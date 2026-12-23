import { revalidateTag } from "next/cache";
import { errorResponse } from "@/lib/api/errors";
import { matchOperation, pathExists, type MatchedOperation } from "@/lib/api/groups";
import { loadMockHandler } from "@/lib/api/mock-loader";
import { proxyToUpstream } from "@/lib/api/proxy";
import { staleTags } from "@/lib/data/tags";
import { assertProductionSafe, getEnv, isLiveGroup } from "@/lib/env";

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

  const response = await respond(request, url, apiPath, match);
  if (response.ok) for (const tag of staleTags(match)) revalidateTag(tag, { expire: 0 });
  return response;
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
