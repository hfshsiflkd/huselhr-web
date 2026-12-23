/**
 * Mock нэвтрэлт: OTP (src/config/auth.ts-ийн тохиргоо) ба `hr_session` cookie.
 * Код dev консолд хэвлэгдэнэ (SMS илгээхгүй). `next start`-д хэвлэхгүй: E2E нь MOCK_OTP_CODE-оор тогтмол код өгнө.
 *
 * Туршилтын дугаар (зөвхөн mock):
 * - Горилогч: `00000000` → админ, `11111111` → анкетгүй шинэ горилогч, бусад 8 оронтой → демо горилогч.
 * - Ажил олгогч (регистр): `0000000` → бүртгэлгүй (404), `1111111` → баталгаажуулалт хүлээгдэж буй,
 *   бусад 7 оронтой → баталгаажсан демо байгууллага. `POST /employers`-ээр бүртгэсэн регистр эхэлж таарна.
 */
import { authConfig } from "@/config/auth";
import type { AuthSession, OtpChallenge } from "@/lib/api/schema";
import { nextId, toUbIso, type MockCompany, type MockDb, type MockOtp, type MockUser } from "../db";
import { fail, json, noContent, readCookie, requireUser, type MockContext } from "../http";
import { asObject, FormCheck, MSG } from "../validate";
import { toMe } from "../views";
import type { MockRoutes } from "./types";

export const MOCK_LOGIN = {
  adminPhone: "00000000",
  newSeekerPhone: "11111111",
  unknownOrgRegister: "0000000",
  pendingOrgRegister: "1111111",
} as const;

const DEMO_SEEKER_ID = "seeker-1";
const ADMIN_ID = "admin-1";
const DEMO_ORG_ID = "company-1";
const PENDING_ORG_ID = "company-8";
const FIXTURE_MASK = "99•• ••33";

type Audience = "seeker" | "employer";

export function maskPhone(phone: string): string {
  return /^[0-9]{8}$/.test(phone) ? `${phone.slice(0, 2)}•• ••${phone.slice(6)}` : FIXTURE_MASK;
}

function secondsLeft(until: number, now: number): number {
  return Math.max(0, Math.ceil((until - now) / 1000));
}

function hhmm(ms: number): string {
  return toUbIso(ms).slice(11, 16);
}

function lockedError(entry: MockOtp, now: number) {
  const until = entry.lockedUntil!;
  return fail(
    423,
    "OTP_LOCKED",
    `${authConfig.otp.maxAttempts} удаа буруу код оруулсан тул аюулгүй байдлын үүднээс ${Math.round(authConfig.otp.lockSeconds / 60)} минут түр хаалаа. ${hhmm(until)} цагаас хойш дахин оролдоно уу.`,
    { lockedUntil: toUbIso(until), attemptsLeft: 0, resendIn: secondsLeft(until, now) },
  );
}

function resolveOrg(db: MockDb, registerNumber: string): MockCompany | null {
  const registered = db.companies.find((company) => company.registerNumber === registerNumber);
  if (registered) return registered;
  if (registerNumber === MOCK_LOGIN.unknownOrgRegister) return null;
  const id = registerNumber === MOCK_LOGIN.pendingOrgRegister ? PENDING_ORG_ID : DEMO_ORG_ID;
  return db.companies.find((company) => company.id === id) ?? null;
}

function readTarget(body: Record<string, unknown>, withCode: boolean): { audience: Audience; key: string; value: string; code: string | null } {
  const form = new FormCheck(body);
  const audience = form.oneOf("audience", ["seeker", "employer"] as const, "Нэвтрэх төрлөө сонгоно уу.");
  let value: string | null = null;
  if (audience === "seeker") value = form.phone("phone");
  if (audience === "employer") value = form.pattern("registerNumber", /^[0-9]{7}$/, MSG.orgRegister);
  const code = withCode ? form.pattern("code", new RegExp(`^[0-9]{${authConfig.otp.codeLength}}$`), `Код ${authConfig.otp.codeLength} оронтой байна.`) : null;
  form.done();
  return { audience: audience!, key: `${audience}:${value}`, value: value!, code };
}

export function sessionCookie(ctx: MockContext, token: string, maxAge: number): string {
  const secure = ctx.url.protocol === "https:" ? "; Secure" : "";
  return `${authConfig.session.cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function userForLogin(db: MockDb, audience: Audience, value: string): { user: MockUser; isNewUser: boolean } {
  if (audience === "employer") {
    const company = resolveOrg(db, value)!;
    const existing = db.users.find((user) => user.role === "employer" && user.companyId === company.id);
    if (existing) return { user: existing, isNewUser: false };
    const user: MockUser = { id: nextId(db, "employer"), role: "employer", name: company.contactName, phoneMasked: maskPhone(company.phone), loginPhone: null, companyId: company.id, candidateId: null };
    db.users.push(user);
    return { user, isNewUser: true };
  }
  const known = db.users.find((user) => user.loginPhone === value);
  if (known) return { user: known, isNewUser: false };
  if (value === MOCK_LOGIN.adminPhone) return { user: db.users.find((user) => user.id === ADMIN_ID)!, isNewUser: false };
  if (value === MOCK_LOGIN.newSeekerPhone || !db.users.some(user=>user.id===DEMO_SEEKER_ID)) {
    const user: MockUser = { id: nextId(db, "seeker"), role: "seeker", name: null, phoneMasked: maskPhone(value), loginPhone: value, companyId: null, candidateId: null };
    db.users.push(user);
    return { user, isNewUser: true };
  }
  return { user: db.users.find((user) => user.id === DEMO_SEEKER_ID)!, isNewUser: false };
}

export function issueCode({db,now}:MockContext,key:string,maskedPhone:string){
    const previous = db.otp.get(key);
    if (previous?.lockedUntil && previous.lockedUntil > now) throw lockedError(previous, now);
    if (previous && previous.resendAt > now) {
      const resendIn = secondsLeft(previous.resendAt, now);
      throw fail(429, "OTP_RESEND_TOO_SOON", `Шинэ код ${resendIn} секундын дараа авах боломжтой.`, { resendIn });
    }
    const { codeLength, ttlSeconds, resendSeconds, maxAttempts } = authConfig.otp;
    const code = process.env.MOCK_OTP_CODE || Array.from({ length: codeLength }, () => Math.floor(Math.random() * 10)).join("");
    const entry: MockOtp = { code, expiresAt: now + ttlSeconds * 1000, resendAt: now + resendSeconds * 1000, attemptsLeft: maxAttempts, lockedUntil: null, maskedPhone };
    db.otp.set(key, entry);
    // eslint-disable-next-line no-console -- локал хөгжүүлэлтэд SMS байхгүй тул mock кодыг терминалд харуулна.
    if (process.env.NODE_ENV !== "production") console.info(`[mock] Нэг удаагийн код: ${code}`);
    const challenge: OtpChallenge = { maskedPhone, codeLength, expiresIn: ttlSeconds, resendIn: resendSeconds, attemptsLeft: maxAttempts, lockedUntil: null };
    return json(challenge);

}

export function consumeCode({db,now}:MockContext,key:string,code:unknown){
    const entry = db.otp.get(key);
    if (entry?.lockedUntil && entry.lockedUntil > now) throw lockedError(entry, now);
    if (!entry || entry.expiresAt <= now) throw fail(410, "OTP_EXPIRED", "Кодын хугацаа дууссан. Шинэ код авна уу.", { expiresIn: 0 });
    if (entry.code !== code) {
      entry.attemptsLeft -= 1;
      if (entry.attemptsLeft <= 0) {
        entry.lockedUntil = now + authConfig.otp.lockSeconds * 1000;
        entry.resendAt = entry.lockedUntil;
        throw lockedError(entry, now);
      }
      throw fail(400, "OTP_INVALID", `Код буруу байна. ${entry.attemptsLeft} оролдлого үлдлээ.`, {
        attemptsLeft: entry.attemptsLeft,
        expiresIn: secondsLeft(entry.expiresAt, now),
        fields: { code: `Код буруу байна. ${entry.attemptsLeft} оролдлого үлдлээ.` },
      });
    }
    db.otp.delete(key);

}

export const authRoutes: MockRoutes = {
  "POST /auth/otp/request": async (ctx) => {
    const { db } = ctx;
    const target = readTarget(asObject(await ctx.body()), false);
    let maskedPhone = maskPhone(target.value);
    if (target.audience === "employer") {
      const company = resolveOrg(db, target.value);
      if (!company) throw fail(404, "NOT_FOUND", "Энэ регистрийн дугаартай байгууллага бүртгэлгүй байна.");
      maskedPhone = maskPhone(company.phone);
    }
    return issueCode(ctx,target.key,maskedPhone);
  },

  "POST /auth/otp/verify": async (ctx) => {
    const { db, now } = ctx;
    const target = readTarget(asObject(await ctx.body()), true);
    if (target.audience === "employer" && !resolveOrg(db, target.value)) {
      throw fail(404, "NOT_FOUND", "Энэ регистрийн дугаартай байгууллага бүртгэлгүй байна.");
    }
    consumeCode(ctx,target.key,target.code);
    const { user, isNewUser } = userForLogin(db, target.audience, target.value);
    const token = crypto.randomUUID();
    db.sessions.set(token, { userId: user.id, expiresAt: now + authConfig.session.maxAgeSeconds * 1000 });
    const body: AuthSession = { user: toMe(db, user), isNewUser };
    return json(body, 200, { "Set-Cookie": sessionCookie(ctx, token, authConfig.session.maxAgeSeconds) });
  },

  "POST /auth/logout": (ctx) => {
    const token = readCookie(ctx.request, authConfig.session.cookieName);
    if (token) ctx.db.sessions.delete(token);
    return noContent({ "Set-Cookie": sessionCookie(ctx, "", 0) });
  },

  "GET /me": (ctx) => json(toMe(ctx.db, requireUser(ctx))),
};

/** Тестэд: кодыг консолоос биш санах ойгоос авна. */
export function peekOtpCode(db: MockDb, audience: Audience, value: string): string | undefined {
  return db.otp.get(`${audience}:${value}`)?.code;
}
