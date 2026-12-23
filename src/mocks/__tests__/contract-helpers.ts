/**
 * Тестийн туслах: mock handler-ийг дуудаж, хариуг contracts/openapi.yaml-ийн схемээр
 * (`scripts/contract.ts`) шалгана. Гэрээнд бичигдээгүй статус ч алдаа.
 */
import { authConfig } from "@/config/auth";
import { matchOperation, type HttpMethod } from "@/lib/api/groups";
import { getDb } from "../db";
import { handleMock } from "../handler";
import { openapi, responseProblem, type Json } from "../../../scripts/contract";

export { openapi };

export class ContractError extends Error {}

export interface CallResult<T = Json> {
  status: number;
  data: T;
  headers: Headers;
  operation: string;
}

export const covered = new Map<string, Set<number>>();

export interface CallOptions {
  /** JSON бие, эсвэл multipart (`FormData`). */
  body?: unknown;
  cookie?: string;
  /** Гэрээгээр шалгахгүй (500, 405 гэх мэт тусгай тохиолдол). */
  skipContract?: boolean;
}

/** `/api/v1` угтваргүй path-аар mock-ийг дуудаж, гэрээгээр шалгана. */
export async function call<T = Json>(method: HttpMethod, pathAndQuery: string, options: CallOptions = {}): Promise<CallResult<T>> {
  const url = new URL(`http://localhost:3000/api/v1${pathAndQuery}`);
  const headers = new Headers();
  const multipart = options.body instanceof FormData;
  if (options.body !== undefined && !multipart) headers.set("content-type", "application/json");
  if (options.cookie) headers.set("cookie", options.cookie);
  const body = options.body === undefined ? undefined : multipart ? (options.body as FormData) : JSON.stringify(options.body);
  const request = new Request(url, { method, headers, body });
  const apiPath = url.pathname.replace(/^\/api\/v1/, "");
  const response = await handleMock(request, apiPath, { dev: true, delay: false });
  const text = await response.text();
  const type = response.headers.get("content-type")?.split(";")[0] ?? "";
  const data = (text && type === "application/json" ? JSON.parse(text) : text || undefined) as T;
  const match = matchOperation(method, apiPath);
  const operation = match ? `${match.operation.method} ${match.operation.path}` : `${method} ${apiPath}`;
  if (!options.skipContract) {
    if (!match) throw new ContractError(`Гэрээнд байхгүй хаяг: ${operation}`);
    const problem = responseProblem(method, match.operation.path, { status: response.status, type, data, empty: !text });
    if (problem) throw new ContractError(`${operation} ${response.status}: гэрээнд таарахгүй\n${problem}\n${text.slice(0, 500)}`);
    if (!covered.has(operation)) covered.set(operation, new Set());
    covered.get(operation)!.add(response.status);
  }
  return { status: response.status, data, headers: response.headers, operation };
}

/** Тестэд session үүсгэнэ (OTP-гүй). */
export function loginAs(userId: string): string {
  const token = `test-${userId}`;
  getDb().sessions.set(token, { userId, expiresAt: Date.now() + 86_400_000 });
  return `${authConfig.session.cookieName}=${token}`;
}
