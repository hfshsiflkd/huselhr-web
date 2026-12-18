import type { MockContext } from "../http";

export type MockRoute = (ctx: MockContext) => Response | Promise<Response>;

/** Түлхүүр: `METHOD /openapi/path/{param}` (src/lib/api/groups.ts-тэй ижил). */
export type MockRoutes = Record<string, MockRoute>;
