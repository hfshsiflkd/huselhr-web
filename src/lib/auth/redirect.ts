import type { UserRole } from "@/lib/api/schema";

export const dashboards = { seeker: "/me", employer: "/employer", admin: "/admin" } as const;

export function routeRole(path: string): UserRole | undefined {
  const segment = path.split(/[/?#]/)[1];
  if (segment === "me") return "seeker";
  if (segment === "admin" || segment === "employer") return segment;
}

/** Зөвхөн дотоод зам болон цонхны төлөв. Давхар кодлол, backslash, протокол, хувийн query-г дамжуулахгүй. */
export function safeNext(value?: string | null): string | null {
  if (!value || !/^\/(?!\/)[a-zA-Z0-9_/-]*(?:\?[^#]*)?$/.test(value)) return null;
  const url = new URL(value, "https://hr.invalid");
  if (/^\/(?:login|api|_next)(?:\/|$)/.test(url.pathname)) return null;
  const flags = new URLSearchParams();
  for (const key of ["apply", "alert", "quick", "register", "report", "share", "help"]) {
    if (url.searchParams.get(key) === "1") flags.set(key, "1");
  }
  return url.pathname + (flags.size ? "?" + flags : "");
}

export function landing(next: string | null, role: UserRole) {
  const path = safeNext(next);
  const expected = path && routeRole(path);
  return path && (!expected || expected === role) ? path : dashboards[role];
}
