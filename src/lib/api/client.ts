/**
 * Browser-ийн API client: үргэлж ижил домэйны BFF (`/api/v1/*`) руу. Cookie (hr_session) browser өөрөө
 * илгээнэ, frontend токен хадгалахгүй. Mock/live сонголтыг BFF хийнэ.
 */
import createClient from "openapi-fetch";
import { networkError, toApiError, unwrap } from "./errors";
import type { CvFile, paths } from "./schema";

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

/** Fetch илгээсэн байтын явцыг мэдээлдэггүй тул CV-д XHR хэрэглэнэ. */
export function uploadCv(file: File, progress: (percent: number) => void, retry = true): Promise<CvFile> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const path = "/me/profile/cv" satisfies keyof paths;
    xhr.open("POST", API_PREFIX + path);
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total) progress(Math.floor((e.loaded * 100) / e.total));
    };
    xhr.onerror = () => reject(networkError(null));
    xhr.onload = () => {
      if (xhr.status === 201 && xhr.response) {
        resolve(xhr.response);
        return;
      }
      const error = toApiError(xhr.status, xhr.response);
      if (xhr.status === 401 && retry && recover) {
        recover(false).then((ok) => (ok ? resolve(uploadCv(file, progress, false)) : reject(error)), reject);
      } else reject(error);
    };
    const body = new FormData();
    body.append("file", file);
    xhr.send(body);
  });
}
