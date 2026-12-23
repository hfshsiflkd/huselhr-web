import type { NextConfig } from "next";
// Харьцангуй зам: next.config-ийн require hook tsconfig-ийн `@/` alias-ыг мэдэхгүй.
import { assertProductionSafe, parseEnv } from "./src/lib/env";

// Орчны хувьсагчийг build/dev эхлэхэд шалгана: буруу утга, эсвэл production-д mock бүлэг үлдсэн бол зогсоно.
const env = parseEnv(process.env);
assertProductionSafe(env);

const nextConfig: NextConfig = {
  // Cache Components ба Partial Prefetching-ийг хамт асаана (Next.js 16.5 docs).
  cacheComponents: true,
  partialPrefetching: true,
  // Сүлжээ тасрахад шилжилтийг алдаа болгохгүй, холбогдмогц үргэлжлүүлнэ (D-016).
  experimental: { useOffline: true },
  async headers() {
    if (env.NEXT_PUBLIC_ENV === "production") return [];
    // Production биш орчныг (preview, staging, development) хайлтын системд индекслүүлэхгүй.
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
