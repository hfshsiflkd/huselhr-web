/**
 * Browser-ийн API client: үргэлж ижил домэйны BFF (`/api/v1/*`) руу. Cookie (hr_session) browser өөрөө
 * илгээнэ, frontend токен хадгалахгүй. Mock/live сонголтыг BFF хийнэ.
 */
import createClient from "openapi-fetch";
import { networkError, toApiError, unwrap } from "./errors";
import type { CvFile, LogoFile, paths } from "./schema";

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

/**
 * Зөвхөн dev: хуудасны `?mockEmpty=1`, `?mockError=1`-ийг унших хүсэлтэд дамжуулна (хоосон, алдааны төлөвийг харах).
 * Session (`/me`) болон ангилал хэвийн ажиллаж, хүрээ, маягт эвдрэхгүй.
 */
function withMockFlags(request: Request, path: string): Request {
  if (process.env.NODE_ENV !== "development" || request.method !== "GET" || path === "/me" || path === "/taxonomies") return request;
  const page = new URLSearchParams(window.location.search);
  const flags = ["mockEmpty", "mockError"].filter((name) => page.get(name) === "1");
  if (!flags.length) return request;
  const url = new URL(request.url);
  flags.forEach((name) => url.searchParams.set(name, "1"));
  return new Request(url, request);
}

export const api = createClient<paths>({
  baseUrl: API_PREFIX,
  credentials: "same-origin",
  fetch: async (original) => {
    const path = new URL(original.url).pathname.slice(API_PREFIX.length);
    const request = withMockFlags(original, path);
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

interface Uploads {
  "/me/profile/cv": CvFile;
  "/employer/org/logo": LogoFile;
}

/** Fetch илгээсэн байтын явцыг мэдээлдэггүй тул файлд XHR хэрэглэнэ. */
export function uploadFile<P extends keyof Uploads & keyof paths>(path: P, file: File, progress: (percent: number) => void, retry = true): Promise<Uploads[P]> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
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
        recover(false).then((ok) => (ok ? resolve(uploadFile(path, file, progress, false)) : reject(error)), reject);
      } else reject(error);
    };
    const body = new FormData();
    body.append("file", file);
    xhr.send(body);
  });
}

export type DownloadPath = "/employer/org/contract";

/** Файл татах. Алдаа гарвал JSON биеийг файл болгож хадгалахгүй, ApiError шиднэ. */
export async function downloadFile(path: DownloadPath, fileName: string): Promise<void> {
  saveBlob(await unwrap(api.GET(path, { parseAs: "blob" })), fileName);
}

/** `parseAs: "blob"` хариуг файл болгож хадгална. `fileName`-д хувийн мэдээлэл оруулахгүй. */
export function saveBlob(blob: unknown, fileName: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob as Blob);
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
}
