import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/env";
import { absoluteUrl } from "@/lib/seo/site";

/** Production биш орчинд бүх хуудсыг хаана. Production-ийн дүрмийг SEO үе шатанд (PLAN 7) нарийвчилна. */
export default function robots(): MetadataRoute.Robots {
  const env = getEnv();
  if (env.NEXT_PUBLIC_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dev/", "/me/", "/employer/", "/admin/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
