/**
 * Серверийн (RSC, Server Action, Route Handler) API client.
 *
 * - Бүлэг API_LIVE_ENDPOINTS-д байвал openapi-fetch → API_BASE_URL (session endpoint-д ирсэн cookie-г дамжуулна).
 * - Үгүй бол mock handler-ийг HTTP-гүйгээр шууд дуудна (build үед ч ажиллана).
 *
 * Компонент энэ модулийн `serverApi` / `publicServerApi`-аар л өгөгдөл авна (mock эсвэл live гэдгийг мэдэхгүй).
 */
import "server-only";
import createClient from "openapi-fetch";
import { cookies } from "next/headers";
import { assertProductionSafe, getEnv, isLiveGroup } from "@/lib/env";
import { errorResponse, unwrap } from "./errors";
import { matchOperation, pathExists } from "./groups";
import { loadMockHandler } from "./mock-loader";
import { proxyToUpstream } from "./proxy";
import type { paths } from "./schema";

/** openapi-fetch-д өгөх дотоод суурь хаяг (сүлжээнд гарахгүй, зөвхөн path задлахад). */
const INTERNAL_BASE = "http://hr.internal/v1";

async function incomingCookie(): Promise<string | null> {
  const store = await cookies();
  const all = store.getAll();
  return all.length ? all.map(({ name, value }) => `${name}=${encodeURIComponent(value)}`).join("; ") : null;
}

function createServerFetch(withSession: boolean, cookieHeader?: string) {
  return async function serverFetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const apiPath = url.pathname.replace(/^\/v1/, "") || "/";
    const match = matchOperation(request.method, apiPath);
    if (!match) return pathExists(apiPath) ? errorResponse(405, "METHOD_NOT_ALLOWED") : errorResponse(404, "NOT_FOUND");

    const headers = new Headers(request.headers);
    headers.delete("cookie");
    if (withSession && match.operation.access === "session") {
      const cookie = cookieHeader ?? await incomingCookie();
      if (cookie) headers.set("cookie", cookie);
    }
    const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.text();
    const forwarded = new Request(request.url, { method: request.method, headers, body: body || undefined });

    const env = getEnv();
    if (isLiveGroup(env, match.operation.group) && env.API_BASE_URL) {
      return proxyToUpstream({ baseUrl: env.API_BASE_URL, pathAndQuery: `${apiPath}${url.search}`, request: forwarded, forwardCookies: true });
    }
    assertProductionSafe(env);
    const handleMock = await loadMockHandler();
    return handleMock(forwarded, apiPath);
  };
}

/** Нэвтэрсэн хэрэглэгчийн cookie-г session endpoint-д дамжуулна (динамик рендер). */
export const serverApi = createClient<paths>({ baseUrl: INTERNAL_BASE, fetch: createServerFetch(true) });

/** Cookie уншихгүй: нийтийн, кэшлэх боломжтой хуудсанд (Нүүр, зарын жагсаалт, байгууллага). */
export const publicServerApi = createClient<paths>({ baseUrl: INTERNAL_BASE, fetch: createServerFetch(false) });

export { unwrap };

/** Proxy-д хүсэлтийн cookie-г шууд дамжуулна. RSC-д cookies() хэрэглэнэ. */
export async function getSession(cookieHeader?: string) {
  const client = cookieHeader === undefined ? serverApi : createClient<paths>({
    baseUrl: INTERNAL_BASE, fetch: createServerFetch(true, cookieHeader),
  });
  const result = await client.GET("/me");
  if (result.response.status === 401) return null;
  return unwrap(Promise.resolve(result));
}
