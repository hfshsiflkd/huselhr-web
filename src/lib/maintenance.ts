import { NextResponse, type NextRequest } from "next/server";
import { errorResponse } from "@/lib/api/errors";
import { getEnv, type MaintenanceWindow } from "@/lib/env";

export const MAINTENANCE_PATH = "/maintenance";

/** Цаг өгөөгүй эсвэл сунжирсан үед дахин оролдох хугацаа, секунд. */
const DEFAULT_RETRY_SECONDS = 3600;
const MIN_RETRY_SECONDS = 300;

export function retryAfter(window: MaintenanceWindow | null, now = Date.now()): number {
  if (!window) return DEFAULT_RETRY_SECONDS;
  return Math.max(MIN_RETRY_SECONDS, Math.ceil((Date.parse(window.end) - now) / 1000));
}

/** Proxy өөрөө хуудсыг авахдаа хэрэглэх тэмдэг. */
const INTERNAL = "x-hr-maintenance";

/** Хуудсыг өөрийг нь авч чадаагүй үед ч хэрэглэгч учрыг мэднэ. */
const FALLBACK = `<!doctype html><html lang="mn"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Засвар үйлчилгээ · ХҮСЭЛ HR</title><h1>Засвар үйлчилгээ хийгдэж байна</h1><p>Сайт түр ажиллахгүй. Тав тухгүй байдал үүсгэсэнд уучлаарай.</p></html>`;

/**
 * `NextResponse.rewrite`-ийн статусыг Next.js хэрэглэдэггүй (хуудас үргэлж 200) тул хуудсыг өөрөө авч 503-тай буцаана.
 * 200 бол хайлтын систем засварын текстийг сайтын агуулга гэж хадгална.
 */
async function maintenanceHtml(request: NextRequest): Promise<string> {
  try {
    const headers = new Headers({ [INTERNAL]: "1" });
    // Хамгаалалттай preview дээр өөрийнхөө хуудсыг авахад Vercel-ийн нэвтрэлт хэрэгтэй. Хэрэглэгчийн session дамжуулахгүй.
    const access = request.cookies.get("_vercel_jwt");
    if (access) headers.set("cookie", `${access.name}=${access.value}`);
    const page = await fetch(new URL(MAINTENANCE_PATH, request.url), { headers, cache: "no-store", redirect: "error" });
    return page.ok ? await page.text() : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

/** Засварын горим асаалттай бол хуудсанд Sys-Maintenance, API-д JSON алдаа (хоёулаа 503). Унтраалттай бол `null`. */
export async function maintenanceResponse(request: NextRequest): Promise<Response | null> {
  const env = getEnv();
  if (!env.MAINTENANCE_MODE) return null;
  const { pathname } = request.nextUrl;
  if (pathname === MAINTENANCE_PATH && request.headers.has(INTERNAL)) return NextResponse.next();
  const headers = { "retry-after": String(retryAfter(env.MAINTENANCE_WINDOW)), "cache-control": "no-store" };
  if (pathname.startsWith("/api/")) {
    const { status, body } = errorResponse(503, "MAINTENANCE");
    return new Response(body, { status, headers: { ...headers, "content-type": "application/json" } });
  }
  return new Response(await maintenanceHtml(request), { status: 503, headers: { ...headers, "content-type": "text/html; charset=utf-8" } });
}
