/**
 * Browser-ийн API client: үргэлж ижил домэйны BFF (`/api/v1/*`) руу. Cookie (hr_session) browser өөрөө
 * илгээнэ, frontend токен хадгалахгүй. Mock/live сонголтыг BFF хийнэ.
 */
import createClient from "openapi-fetch";
import { unwrap } from "./errors";
import type { paths } from "./schema";

export const API_PREFIX = "/api/v1";

export const api = createClient<paths>({ baseUrl: API_PREFIX, credentials: "same-origin" });

export { unwrap };
