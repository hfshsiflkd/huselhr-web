import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components ба Partial Prefetching-ийг хамт асаана (Next.js 16.5 docs).
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
