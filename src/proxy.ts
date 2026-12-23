import { NextRequest, NextResponse } from "next/server";
import { authConfig } from "@/config/auth";
import { getSession } from "@/lib/api/server";
import { MAINTENANCE_PATH, maintenanceResponse } from "@/lib/maintenance";
import { dashboards, routeRole, safeNext } from "@/lib/auth/redirect";

/** Ямар ч route-д таарахгүй зам: `not-found.tsx`, HTTP 404. */
const HIDDEN = "/not-found";

export async function proxy(request: NextRequest) {
  const maintenance = await maintenanceResponse(request);
  if (maintenance) return maintenance;
  const { pathname, search } = request.nextUrl;
  if (pathname === MAINTENANCE_PATH) return NextResponse.rewrite(new URL(HIDDEN, request.url));
  const required = routeRole(pathname);
  if (!required) return NextResponse.next();
  const token = request.cookies.get(authConfig.session.cookieName)?.value;
  const user = token ? await getSession(authConfig.session.cookieName + "=" + encodeURIComponent(token)) : null;
  // Байхгүй хаягтай ижил 404 хуудас: админы хэсэг байгааг илчлэхгүй.
  if (required === "admin" && user?.role !== "admin") return NextResponse.rewrite(new URL(HIDDEN, request.url));
  if (!user) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", safeNext(pathname + search) ?? dashboards[required]);
    return NextResponse.redirect(login);
  }
  if (user.role !== required) return NextResponse.redirect(new URL(dashboards[user.role], request.url));
  return NextResponse.next();
}

/** Статик файл, robots.txt, sitemap.xml-ээс бусад бүх хаяг: засварын горим сайтыг бүхэлд нь хаана. */
export const config = { matcher: ["/((?!_next/|brand/|icon\\.png|robots\\.txt|sitemap\\.xml).*)"] };
