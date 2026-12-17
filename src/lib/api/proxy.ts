import { DEFAULT_MESSAGES, errorResponse } from "./errors";

/** Backend руу дамжуулах хүлээлт (BFF, server adapter). */
export const UPSTREAM_TIMEOUT_MS = 10_000;

/** RFC 9110 hop-by-hop ба дахин тооцогдох толгойнууд: дамжуулахгүй. */
const HOP_BY_HOP = [
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "proxy-connection",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
];

/** `Connection: foo, bar`-д нэрлэгдсэн толгойг ч хасна. */
export function stripHopByHop(headers: Headers): Headers {
  const result = new Headers(headers);
  const listed = (headers.get("connection") ?? "")
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);
  for (const name of [...HOP_BY_HOP, ...listed]) result.delete(name);
  return result;
}

/**
 * Backend-ийн Set-Cookie-ийн `Domain`-ийг хасна: cookie frontend домэйнд (BFF) хадгалагдана, browser
 * backend руу шууд хандахгүй (design/API-ENDPOINTS.md).
 */
export function rewriteSetCookie(value: string): string {
  return value
    .split(";")
    .filter((part) => !/^\s*domain\s*=/i.test(part))
    .join(";");
}

export interface ProxyOptions {
  /** Жишээ: https://api.[ДОМЭЙН]/v1 */
  baseUrl: string;
  /** `/v1`-гүй path ба query: `/jobs?page=1`. */
  pathAndQuery: string;
  request: Request;
  /** Нэмэлт толгой (x-forwarded-*). */
  extraHeaders?: Record<string, string>;
  /** Cookie дамжуулах эсэх (public endpoint-д үгүй). */
  forwardCookies?: boolean;
  timeoutMs?: number;
}

/** Хүсэлтийг backend руу дамжуулж, хариуг (Set-Cookie-той) буцаана. Алдааг гэрээний Error болгоно. */
export async function proxyToUpstream({
  baseUrl,
  pathAndQuery,
  request,
  extraHeaders,
  forwardCookies = true,
  timeoutMs = UPSTREAM_TIMEOUT_MS,
}: ProxyOptions): Promise<Response> {
  const target = `${baseUrl.replace(/\/+$/, "")}${pathAndQuery}`;
  const headers = stripHopByHop(request.headers);
  if (!forwardCookies) headers.delete("cookie");
  // undici хариуг өөрөө задалдаг тул шахалтгүй авна (content-encoding зөрөхгүй).
  headers.set("accept-encoding", "identity");
  for (const [name, value] of Object.entries(extraHeaders ?? {})) headers.set(name, value);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (cause) {
    const timeout = cause instanceof DOMException && (cause.name === "TimeoutError" || cause.name === "AbortError");
    return timeout
      ? errorResponse(504, "UPSTREAM_TIMEOUT", DEFAULT_MESSAGES.UPSTREAM_TIMEOUT)
      : errorResponse(502, "UPSTREAM_UNAVAILABLE", DEFAULT_MESSAGES.UPSTREAM_UNAVAILABLE);
  }

  const responseHeaders = stripHopByHop(upstream.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("set-cookie");
  for (const cookie of upstream.headers.getSetCookie()) responseHeaders.append("set-cookie", rewriteSetCookie(cookie));
  responseHeaders.set("x-hr-source", "live");
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: responseHeaders });
}
