/**
 * Mock API-ийн нэвтрэх цэг. BFF (`/api/v1/*`) болон серверийн adapter (src/lib/api/server.ts) HTTP-гүйгээр
 * шууд дуудна. Production bundle-д орохгүй (src/lib/api/mock-loader.ts).
 *
 * Зөвхөн development (`NODE_ENV=development`):
 * - 150–400 мс саатал (ачааллын төлөвийг харахад);
 * - `?mockError=1` → 500 алдаа; `?mockEmpty=1` → жагсаалт хоосон.
 */
import { DEFAULT_MESSAGES } from "@/lib/api/errors";
import { matchOperation, pathExists } from "@/lib/api/groups";
import { createContext, fail, HttpError } from "./http";
import { mockRoutes } from "./handlers";

export interface MockOptions {
  /** Саатал, mockError, mockEmpty-г идэвхжүүлнэ. Анхдагч: NODE_ENV === "development". */
  dev?: boolean;
  /** Саатлыг унтраах (тест). */
  delay?: boolean;
}

const MIN_DELAY_MS = 150;
const MAX_DELAY_MS = 400;

function withSource(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("x-hr-source", "mock");
  headers.set("cache-control", "no-store");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export async function handleMock(request: Request, apiPath: string, options: MockOptions = {}): Promise<Response> {
  const dev = options.dev ?? process.env.NODE_ENV === "development";
  const url = new URL(request.url);
  if (dev && options.delay !== false) {
    await new Promise((resolve) => setTimeout(resolve, MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS)));
  }
  try {
    const match = matchOperation(request.method, apiPath);
    if (!match) {
      throw pathExists(apiPath) ? fail(405, "METHOD_NOT_ALLOWED") : fail(404, "NOT_FOUND", "Хаяг олдсонгүй.");
    }
    if (dev && url.searchParams.get("mockError") === "1") throw fail(500, "INTERNAL", DEFAULT_MESSAGES.INTERNAL);
    const route = mockRoutes[`${match.operation.method} ${match.operation.path}`];
    if (!route) throw fail(501, "INTERNAL", "Mock handler бичигдээгүй.");
    const ctx = createContext(request, match.params, { empty: dev && url.searchParams.get("mockEmpty") === "1" });
    return withSource(await route(ctx));
  } catch (error) {
    if (error instanceof HttpError) return withSource(error.response);
    // eslint-disable-next-line no-console -- mock handler-ийн алдаа, серверийн log-д л гарна.
    console.error("[mock] Алдаа:", error);
    return withSource(Response.json({ code: "INTERNAL", message: DEFAULT_MESSAGES.INTERNAL }, { status: 500 }));
  }
}
