import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/data/public";
import { companyPath, jobPath } from "@/lib/jobs/view";
import { absoluteUrl } from "@/lib/seo/site";

/** Нийтийн статик хуудас (3-р үе шат). Нэвтрэх, самбарын хуудас орохгүй. */
const STATIC_ROUTES: { path: string; priority: number; changeFrequency: "hourly" | "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "hourly" },
  { path: "/employers", priority: 0.7, changeFrequency: "monthly" },
  { path: "/services", priority: 0.6, changeFrequency: "monthly" },
  { path: "/special-services", priority: 0.5, changeFrequency: "monthly" },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contracts", priority: 0.3, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
];

/** sitemap.xml: статик хуудас + нээлттэй зар + тэдгээрийн байгууллага (кэш: «hours»). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
  try {
    const { jobs, companies } = await getSitemapEntries();
    for (const job of jobs) {
      routes.push({
        url: absoluteUrl(jobPath(job)),
        lastModified: job.postedAt ?? undefined,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
    for (const company of companies) {
      routes.push({ url: absoluteUrl(companyPath(company)), changeFrequency: "weekly", priority: 0.6 });
    }
  } catch {
    // API ажиллахгүй бол статик хуудсуудыг л буцаана.
  }
  return routes;
}
