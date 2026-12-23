/**
 * Нийтийн хуудасны кэштэй өгөгдөл (Cache Components: "use cache" + cacheLife + cacheTag).
 * Бүгд `publicServerApi`-аар (cookie уншихгүй), тиймээс кэшлэх боломжтой. Хариу бүр `fetchedAt`-тэй:
 * «Өнөөдөр», «2 хоногийн өмнө» зэргийг кэшлэгдсэн мөчөөр тооцно (рендерт `Date.now()` дуудахгүй).
 *
 * Шошго: `jobs` (жагсаалт), `job` (бүх зарын дэлгэрэнгүй), `job:{id}`, `companies`, `company:{slug}`, `taxonomies`.
 * BFF-ээр бичсэний дараа аль шошго хүчингүй болохыг `./tags.ts` шийднэ.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { ApiError } from "@/lib/api/errors";
import { publicServerApi, unwrap } from "@/lib/api/server";
import type { components } from "@/lib/api/schema";
import type { ListJobsQuery } from "@/lib/jobs/filters";

/** Жагсаалт ~60 сек, зар ~5 мин (Промпт 3 §4). */
export const CACHE_LIFE = {
  jobList: { stale: 60, revalidate: 60, expire: 3600 },
  job: { stale: 300, revalidate: 300, expire: 86_400 },
} as const;

export type JobListPage = components["schemas"]["JobListPage"];
export type JobDetail = components["schemas"]["JobDetail"];
export type CompanyDetail = components["schemas"]["CompanyDetail"];
export type CompanySummary = components["schemas"]["CompanySummary"];
export type Job = components["schemas"]["Job"];
export type Taxonomies = components["schemas"]["Taxonomies"];

export type WithTime<T> = T & { fetchedAt: number };

/**
 * Зөвхөн development: `?mockError=1`, `?mockEmpty=1`-ийг mock руу дамжуулж алдаа, хоосон төлвийг шалгана
 * (src/mocks/handler.ts). Production-д хэзээ ч илгээхгүй.
 */
export interface MockFlags {
  mockError?: boolean;
  mockEmpty?: boolean;
}

function withMockFlags<Q extends object>(query: Q, flags: MockFlags | undefined): Q {
  if (process.env.NODE_ENV !== "development" || !flags) return query;
  return {
    ...query,
    ...(flags.mockError ? { mockError: "1" } : {}),
    ...(flags.mockEmpty ? { mockEmpty: "1" } : {}),
  };
}

function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

export async function getTaxonomies(): Promise<Taxonomies> {
  "use cache";
  cacheLife("hours");
  cacheTag("taxonomies");
  return unwrap(publicServerApi.GET("/taxonomies"));
}

/** Шүүлтгүй жагсаалт: «18 нээлттэй ажлын байр · 7 байгууллага», ачаалж буй үеийн шүүлтүүрийн тоо. */
export async function getJobOverview(): Promise<WithTime<JobListPage>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");
  const data = await unwrap(publicServerApi.GET("/jobs", { params: { query: {} } }));
  return { ...data, fetchedAt: Date.now() };
}

/** Шүүлттэй жагсаалт (Нүүр). Алдааг дуудагч барина (State-Home-Error). */
export async function getJobList(query: ListJobsQuery, flags?: MockFlags): Promise<WithTime<JobListPage>> {
  "use cache";
  cacheLife(CACHE_LIFE.jobList);
  cacheTag("jobs");
  const data = await unwrap(publicServerApi.GET("/jobs", { params: { query: withMockFlags(query, flags) } }));
  return { ...data, fetchedAt: Date.now() };
}

/** Зарын дэлгэрэнгүй. Байхгүй (эсвэл нийтэд харагдахгүй) бол `null`. */
export async function getJob(id: string): Promise<WithTime<JobDetail> | null> {
  "use cache";
  cacheLife(CACHE_LIFE.job);
  cacheTag("job", `job:${id}`);
  try {
    const data = await unwrap(publicServerApi.GET("/jobs/{id}", { params: { path: { id } } }));
    cacheTag(`company:${data.company.slug}`);
    return { ...data, fetchedAt: Date.now() };
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

/** Төстэй зар (4 хүртэл). Алдаа гарвал хоосон: зарын хуудсыг унагахгүй. */
export async function getSimilarJobs(id: string): Promise<Job[]> {
  "use cache";
  cacheLife(CACHE_LIFE.job);
  cacheTag(`job:${id}`, "jobs");
  try {
    const data = await unwrap(publicServerApi.GET("/jobs/{id}/similar", { params: { path: { id } } }));
    return data.items;
  } catch {
    return [];
  }
}

export async function getFeaturedCompanies(): Promise<CompanySummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("companies");
  try {
    const data = await unwrap(publicServerApi.GET("/companies/featured"));
    return data.items;
  } catch {
    return [];
  }
}

export async function getCompany(slug: string): Promise<WithTime<CompanyDetail> | null> {
  "use cache";
  cacheLife(CACHE_LIFE.job);
  cacheTag("companies", `company:${slug}`);
  try {
    const data = await unwrap(publicServerApi.GET("/companies/{slug}", { params: { path: { slug } } }));
    return { ...data, fetchedAt: Date.now() };
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

/** sitemap.xml: бүх нээлттэй зар (хуудас бүрээр), тэдгээрийн байгууллага. */
export async function getSitemapEntries(): Promise<{ jobs: Job[]; companies: CompanySummary[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag("jobs");
  const jobs: Job[] = [];
  for (let page = 1; page <= 50; page += 1) {
    const data = await unwrap(publicServerApi.GET("/jobs", { params: { query: { page, pageSize: 50 } } }));
    jobs.push(...data.items);
    if (page * data.pageSize >= data.total || data.items.length === 0) break;
  }
  const companies = new Map<string, CompanySummary>();
  for (const job of jobs) companies.set(job.company.slug, job.company);
  return { jobs, companies: [...companies.values()] };
}
