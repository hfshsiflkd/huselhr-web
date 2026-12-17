// @vitest-environment node
/** OTP-ийн бүх төлөв (src/config/auth.ts): илгээсэн, дахин илгээх хэт эрт, буруу, хугацаа дууссан, түр хаалт, амжилт. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authConfig } from "@/config/auth";
import { getDb, resetMockDb } from "../db";
import { MOCK_LOGIN, peekOtpCode } from "../handlers/auth";
import { call } from "./contract-helpers";

const START = Date.parse("2026-12-17T14:30:00+08:00");
const PHONE = "99112233";
const seekerRequest = { audience: "seeker", phone: PHONE };
const verify = (code: string, phone = PHONE) => call<Record<string, unknown>>("POST", "/auth/otp/verify", { body: { audience: "seeker", phone, code } });
const wrong = (code: string) => (code === "000000" ? "111111" : "000000");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: START });
  resetMockDb();
  vi.spyOn(console, "info").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
});

describe("OTP", () => {
  it("код илгээнэ: тохиргооны утгууд, код консолд хэвлэгдэнэ", async () => {
    const { status, data } = await call("POST", "/auth/otp/request", { body: seekerRequest });
    expect(status).toBe(200);
    expect(data).toEqual({
      maskedPhone: "99•• ••33",
      codeLength: authConfig.otp.codeLength,
      expiresIn: authConfig.otp.ttlSeconds,
      resendIn: authConfig.otp.resendSeconds,
      attemptsLeft: authConfig.otp.maxAttempts,
      lockedUntil: null,
    });
    const code = peekOtpCode(getDb(), "seeker", PHONE)!;
    expect(code).toMatch(/^[0-9]{6}$/);
    expect(console.info).toHaveBeenCalledWith(expect.stringContaining(code));
  });

  it("дахин илгээх хугацаа болоогүй бол 429 OTP_RESEND_TOO_SOON (resendIn)", async () => {
    await call("POST", "/auth/otp/request", { body: seekerRequest });
    vi.advanceTimersByTime(20_000);
    const { status, data } = await call("POST", "/auth/otp/request", { body: seekerRequest });
    expect(status).toBe(429);
    expect(data).toMatchObject({ code: "OTP_RESEND_TOO_SOON", resendIn: 40 });
    vi.advanceTimersByTime(40_000);
    expect((await call("POST", "/auth/otp/request", { body: seekerRequest })).status).toBe(200);
  });

  it("буруу код: 400 OTP_INVALID, үлдсэн оролдлого буурна", async () => {
    await call("POST", "/auth/otp/request", { body: seekerRequest });
    const code = peekOtpCode(getDb(), "seeker", PHONE)!;
    const { status, data } = await verify(wrong(code));
    expect(status).toBe(400);
    expect(data).toMatchObject({ code: "OTP_INVALID", attemptsLeft: 4, message: "Код буруу байна. 4 оролдлого үлдлээ." });
  });

  it("5 удаа буруу бол 423 OTP_LOCKED, 15 минут хаана, дахин код авахыг ч хаана", async () => {
    await call("POST", "/auth/otp/request", { body: seekerRequest });
    const code = peekOtpCode(getDb(), "seeker", PHONE)!;
    for (let i = 0; i < authConfig.otp.maxAttempts - 1; i++) expect((await verify(wrong(code))).status).toBe(400);
    const locked = await verify(wrong(code));
    expect(locked.status).toBe(423);
    expect(locked.data).toMatchObject({ code: "OTP_LOCKED", attemptsLeft: 0, lockedUntil: "2026-12-17T14:45:00+08:00" });
    expect(locked.data.message).toBe("5 удаа буруу код оруулсан тул аюулгүй байдлын үүднээс 15 минут түр хаалаа. 14:45 цагаас хойш дахин оролдоно уу.");
    expect((await verify(code)).status).toBe(423);
    expect((await call("POST", "/auth/otp/request", { body: seekerRequest })).status).toBe(423);
    vi.advanceTimersByTime(authConfig.otp.lockSeconds * 1000);
    expect((await call("POST", "/auth/otp/request", { body: seekerRequest })).status).toBe(200);
  });

  it("хугацаа дууссан код 410 OTP_EXPIRED", async () => {
    await call("POST", "/auth/otp/request", { body: seekerRequest });
    const code = peekOtpCode(getDb(), "seeker", PHONE)!;
    vi.advanceTimersByTime(authConfig.otp.ttlSeconds * 1000);
    const { status, data } = await verify(code);
    expect(status).toBe(410);
    expect(data).toMatchObject({ code: "OTP_EXPIRED", message: "Кодын хугацаа дууссан. Шинэ код авна уу." });
  });

  it("зөв код: hr_session cookie (HttpOnly, SameSite=Lax), код нэг удаа л хүчинтэй", async () => {
    await call("POST", "/auth/otp/request", { body: seekerRequest });
    const code = peekOtpCode(getDb(), "seeker", PHONE)!;
    const ok = await verify(code);
    expect(ok.status).toBe(200);
    expect(ok.data).toMatchObject({ isNewUser: false, user: { id: "seeker-1", role: "seeker" } });
    const cookie = ok.headers.get("set-cookie")!;
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).not.toContain("Secure");
    const session = cookie.split(";")[0];
    expect((await call("GET", "/me", { cookie: session })).status).toBe(200);
    expect((await verify(code)).status).toBe(410);
    const logout = await call("POST", "/auth/logout", { cookie: session });
    expect(logout.headers.get("set-cookie")).toContain("Max-Age=0");
    expect((await call("GET", "/me", { cookie: session })).status).toBe(401);
  });

  it("шинэ горилогч (11111111) анкетгүй, админ (00000000)", async () => {
    await call("POST", "/auth/otp/request", { body: { audience: "seeker", phone: MOCK_LOGIN.newSeekerPhone } });
    const fresh = await verify(peekOtpCode(getDb(), "seeker", MOCK_LOGIN.newSeekerPhone)!, MOCK_LOGIN.newSeekerPhone);
    expect(fresh.data).toMatchObject({ isNewUser: true, user: { role: "seeker", profileKind: null } });
    const session = fresh.headers.get("set-cookie")!.split(";")[0];
    expect((await call("GET", "/me/profile", { cookie: session })).status).toBe(404);

    await call("POST", "/auth/otp/request", { body: { audience: "seeker", phone: MOCK_LOGIN.adminPhone } });
    const adminLogin = await verify(peekOtpCode(getDb(), "seeker", MOCK_LOGIN.adminPhone)!, MOCK_LOGIN.adminPhone);
    expect(adminLogin.data).toMatchObject({ user: { role: "admin" } });
  });

  it("ажил олгогч регистрээр: бүртгэлгүй 404, хүлээгдэж буй, баталгаажсан", async () => {
    const unknown = await call("POST", "/auth/otp/request", { body: { audience: "employer", registerNumber: MOCK_LOGIN.unknownOrgRegister } });
    expect(unknown.status).toBe(404);
    expect(unknown.data).toMatchObject({ message: "Энэ регистрийн дугаартай байгууллага бүртгэлгүй байна." });
    for (const [registerNumber, status] of [[MOCK_LOGIN.pendingOrgRegister, "pending"], ["7777777", "verified"]] as const) {
      await call("POST", "/auth/otp/request", { body: { audience: "employer", registerNumber } });
      const code = peekOtpCode(getDb(), "employer", registerNumber)!;
      const login = await call("POST", "/auth/otp/verify", { body: { audience: "employer", registerNumber, code } });
      expect(login.data).toMatchObject({ user: { role: "employer", org: { verificationStatus: status } } });
    }
  });
});
