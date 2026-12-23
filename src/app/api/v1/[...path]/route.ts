import { revalidateTag } from "next/cache";
import { authConfig } from "@/config/auth";
import { errorResponse } from "@/lib/api/errors";
import { matchOperation, pathExists, type MatchedOperation } from "@/lib/api/groups";
import { loadMockHandler } from "@/lib/api/mock-loader";
import { proxyToUpstream } from "@/lib/api/proxy";
import { staleTags } from "@/lib/data/tags";
import { assertProductionSafe, getEnv, isLiveGroup } from "@/lib/env";
import { isCrossSiteWrite } from "@/lib/security/origin";

/**
 * BFF (design/API-ENDPOINTS.md): browser үргэлж ижил домэйны /api/v1/* руу хандана.
 * Бүлэг API_LIVE_ENDPOINTS-д байвал backend руу дамжуулна (method, query, body, Cookie; Set-Cookie буцаана),
 * үгүй бол in-process mock. Амжилттай бичсэний дараа холбогдох нийтийн кэшийг хүчингүй болгоно.
 */
async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const apiPath = url.pathname.replace(/^\/api\/v1/, "") || "/";
  const match = matchOperation(request.method, apiPath);
  if (!match) {
    return pathExists(apiPath) ? errorResponse(405, "METHOD_NOT_ALLOWED") : errorResponse(404, "NOT_FOUND");
  }

  // Өөр сайтаас хэрэглэгчийн cookie-г ашиглаж бичихийг хориглоно (CSRF, D-020).
  if (isCrossSiteWrite(request)) return errorResponse(403, "FORBIDDEN");

  // Зочин: backend-ээс асуух зүйлгүй. 401 биш 204 өгснөөр хуудас бүрт browser-ийн console-д алдаа бичигдэхгүй (D-018).
  if (request.method === "GET" && apiPath === "/me" && !hasSession(request)) {
    return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  }

  const response = await respond(request, url, apiPath, match);
  if (response.ok) for (const tag of staleTags(match)) revalidateTag(tag, { expire: 0 });
  return response;
}

function hasSession(request: Request): boolean {
  return (request.headers.get("cookie") ?? "").split(";").some((part) => part.trim().startsWith(`${authConfig.session.cookieName}=`));
}

async function respond(request: Request, url: URL, apiPath: string, match: MatchedOperation): Promise<Response> {
  const env = getEnv();
  if (isLiveGroup(env, match.operation.group) && env.API_BASE_URL) {
    return proxyToUpstream({
      baseUrl: env.API_BASE_URL,
      pathAndQuery: `${apiPath}${url.search}`,
      request,
      forwardCookies: match.operation.access === "session",
      extraHeaders: {
        "x-forwarded-host": url.host,
        "x-forwarded-proto": url.protocol.replace(":", ""),
      },
    });
  }

  assertProductionSafe(env);
  const handleMock = await loadMockHandler();
  return handleMock(request, apiPath);
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
