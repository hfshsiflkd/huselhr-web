/**
 * Mock handler-ийн нийтлэг хэрэгсэл: контекст, хариу, хуудаслалт, query уншилт.
 */
import { authConfig } from "@/config/auth";
import { DEFAULT_MESSAGES, type ApiErrorCode, type ApiErrorBody } from "@/lib/api/errors";
import { getDb, type MockDb, type MockUser } from "./db";

/** design/API-ENDPOINTS.md: анхдагч хуудасны хэмжээ (Нүүр «1–8 / 18 зар»). */
export const DEFAULT_PAGE_SIZE = 8;
export const MAX_PAGE_SIZE = 50;

export interface MockContext {
  request: Request;
  url: URL;
  query: URLSearchParams;
  params: Record<string, string>;
  db: MockDb;
  now: number;
  /** `?mockEmpty=1` (зөвхөн development): жагсаалт хоосон. */
  empty: boolean;
  /** Session-ий хэрэглэгч (байхгүй бол null). */
  user: MockUser | null;
  /** JSON бие (байхгүй бол undefined). Формат буруу бол HttpError. */
  body: () => Promise<unknown>;
}

/** Handler-ээс шидэх хариу (алдааны урсгалыг энгийн болгоно). */
export class HttpError extends Error {
  constructor(readonly response: Response) {
    super(`HTTP ${response.status}`);
  }
}

export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  return Response.json(data, { status, headers });
}

export function noContent(headers?: HeadersInit): Response {
  return new Response(null, { status: 204, headers });
}

export function fail(status: number, code: ApiErrorCode, message?: string, extra?: Omit<ApiErrorBody, "code" | "message">): HttpError {
  return new HttpError(Response.json({ code, message: message ?? DEFAULT_MESSAGES[code], ...extra }, { status }));
}

export const notFound = (message = "Олдсонгүй.") => fail(404, "NOT_FOUND", message);
export const conflict = (message: string) => fail(409, "CONFLICT", message);
export const forbidden = (message = "Энэ үйлдлийг хийх эрх байхгүй.") => fail(403, "FORBIDDEN", message);

export function validationFailed(fields: Record<string, string>, message?: string): HttpError {
  return fail(400, "VALIDATION_FAILED", message ?? DEFAULT_MESSAGES.VALIDATION_FAILED, { fields });
}

// ---------- Query ----------

export function queryList(query: URLSearchParams, name: string): string[] {
  return query
    .getAll(name)
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);
}

/** Сөрөг биш бүхэл тоо. Буруу бол validation алдаа. */
export function queryInt(query: URLSearchParams, name: string, fields: Record<string, string>, { min = 0, max }: { min?: number; max?: number } = {}): number | undefined {
  const raw = query.get(name);
  if (raw === null || raw === "") return undefined;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || (max !== undefined && value > max)) {
    fields[name] = max !== undefined ? `${min}–${max} хооронд бүхэл тоо оруулна уу.` : "Бүхэл тоо оруулна уу.";
    return undefined;
  }
  return value;
}

export function queryEnum<T extends string>(query: URLSearchParams, name: string, allowed: readonly T[], fields: Record<string, string>): T | undefined {
  const raw = query.get(name);
  if (raw === null || raw === "") return undefined;
  if (!(allowed as readonly string[]).includes(raw)) {
    fields[name] = "Сонголт буруу байна.";
    return undefined;
  }
  return raw as T;
}

export function queryBool(query: URLSearchParams, name: string, fallback: boolean): boolean {
  const raw = query.get(name);
  if (raw === null || raw === "") return fallback;
  return raw === "true" || raw === "1";
}

export interface PageParams {
  page: number;
  pageSize: number;
}

export function pageParams(query: URLSearchParams, fields: Record<string, string>): PageParams {
  return {
    page: queryInt(query, "page", fields, { min: 1 }) ?? 1,
    pageSize: queryInt(query, "pageSize", fields, { min: 1, max: MAX_PAGE_SIZE }) ?? DEFAULT_PAGE_SIZE,
  };
}

export function paginate<T>(items: readonly T[], { page, pageSize }: PageParams): { items: T[]; total: number; page: number; pageSize: number } {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize };
}

/** Query-ийн алдааг шалгаад шиднэ. */
export function assertNoFieldErrors(fields: Record<string, string>): void {
  if (Object.keys(fields).length > 0) throw validationFailed(fields);
}

// ---------- Session ----------

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export function sessionUser(db: MockDb, request: Request, now: number): MockUser | null {
  const token = readCookie(request, authConfig.session.cookieName);
  if (!token) return null;
  const session = db.sessions.get(token);
  if (!session || session.expiresAt <= now) return null;
  return db.users.find((user) => user.id === session.userId) ?? null;
}

export function requireUser(ctx: MockContext, ...roles: MockUser["role"][]): MockUser {
  if (!ctx.user) throw fail(401, "UNAUTHORIZED", "Нэвтэрнэ үү.");
  if (roles.length > 0 && !roles.includes(ctx.user.role)) throw forbidden();
  return ctx.user;
}

export function createContext(request: Request, params: Record<string, string>, flags: { empty: boolean }): MockContext {
  const db = getDb();
  const now = Date.now();
  const url = new URL(request.url);
  let parsed: { value: unknown } | undefined;
  return {
    request,
    url,
    query: url.searchParams,
    params,
    db,
    now,
    empty: flags.empty,
    user: sessionUser(db, request, now),
    body: async () => {
      if (parsed) return parsed.value;
      const text = await request.text();
      if (!text) {
        parsed = { value: undefined };
        return undefined;
      }
      try {
        parsed = { value: JSON.parse(text) };
      } catch {
        throw validationFailed({}, "Хүсэлтийн формат буруу байна.");
      }
      return parsed.value;
    },
  };
}
