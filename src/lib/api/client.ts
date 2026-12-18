/**
 * Browser-ийн API client: үргэлж ижил домэйны BFF (`/api/v1/*`) руу. Cookie (hr_session) browser өөрөө
 * илгээнэ, frontend токен хадгалахгүй. Mock/live сонголтыг BFF хийнэ.
 */
import createClient from "openapi-fetch";
import { unwrap } from "./errors";
import type { paths } from "./schema";

export const API_PREFIX = "/api/v1";

type Recover = (sessionProbe: boolean) => Promise<boolean>;
let recover: Recover | undefined;

/** Зөвхөн browser-д, нэг AuthProvider. Дахин нэвтрэхэд анхны хүсэлтийг нэг удаа сэргээнэ. */
export function onUnauthorized(handler: Recover) {
  recover = handler;
  return () => {
    if (recover === handler) recover = undefined;
  };
}

export const api = createClient<paths>({
  baseUrl: API_PREFIX,
  credentials: "same-origin",
  fetch: async (request) => {
    const path = new URL(request.url).pathname.slice(API_PREFIX.length);
    if (!recover || path.startsWith("/auth/")) return fetch(request);
    const retry = request.clone();
    const response = await fetch(request);
    if (response.status === 401 && (await recover?.(path === "/me")) && !request.signal.aborted) {
      return fetch(retry);
    }
    return response;
  },
});

export { unwrap };
