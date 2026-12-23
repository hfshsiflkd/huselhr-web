import type { NextConfig } from "next";
// Харьцангуй зам: next.config-ийн require hook tsconfig-ийн `@/` alias-ыг мэдэхгүй.
import { assertProductionSafe, parseEnv } from "./src/lib/env";
import { securityHeaders } from "./src/lib/security/headers";

// Орчны хувьсагчийг build/dev эхлэхэд шалгана: буруу утга, эсвэл production-д mock бүлэг үлдсэн бол зогсоно.
const env = parseEnv(process.env);
assertProductionSafe(env);

const nextConfig: NextConfig = {
  // Cache Components ба Partial Prefetching-ийг хамт асаана (Next.js 16.5 docs).
  cacheComponents: true,
  partialPrefetching: true,
  // Сүлжээ тасрахад шилжилтийг алдаа болгохгүй, холбогдмогц үргэлжлүүлнэ (D-016).
  experimental: { useOffline: true },
  poweredByHeader: false,
  async headers() {
    const headers = securityHeaders({
      development: process.env.NODE_ENV === "development",
      vercelPreview: process.env.VERCEL_ENV === "preview",
      https: !!process.env.VERCEL || env.NEXT_PUBLIC_SITE_URL.startsWith("https:"),
    });
    // Production биш орчныг (preview, staging, development) хайлтын системд индекслүүлэхгүй.
    if (env.NEXT_PUBLIC_ENV !== "production") headers.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    return [{ source: "/:path*", headers }];
  },
};

export default nextConfig;
