/** Нийтийн endpoint: taxonomies, jobs, companies. */
import type { JobListPage } from "@/lib/api/schema";
import type { MockDb, MockJob } from "../db";
import { nextId } from "../db";
import {
  assertNoFieldErrors,
  json,
  notFound,
  pageParams,
  paginate,
  queryBool,
  queryEnum,
  queryInt,
  queryList,
  type MockContext,
} from "../http";
import { asObject, FormCheck, MSG } from "../validate";
import { byPostedDesc, isJobPublic, isJobViewable, jobById, openJobs, toCompanyDetail, toCompanySummary, toJob, toJobDetail } from "../views";
import type { MockRoutes } from "./types";

/** Өдрийн цалинг сарын цалинтай харьцуулах ажлын өдрийн тоо (таамаг, backend тохирно). */
const WORK_DAYS_PER_MONTH = 22;
const TABS = ["all", "new", "daily", "internship"] as const;
const SORTS = ["newest", "salary"] as const;

interface JobFilters {
  q?: string;
  location: string[];
  profession: string[];
  level: string[];
  schedule: string[];
  quick: string[];
  salaryMin?: number;
  salaryMax?: number;
  includeNegotiable: boolean;
  tab: (typeof TABS)[number];
}

type Dimension = "location" | "profession" | "level" | "schedule" | "quick" | "tab";

function monthly(value: number | null, period: string): number | null {
  if (value === null) return null;
  return period === "day" ? value * WORK_DAYS_PER_MONTH : value;
}

function matchesSalary(job: MockJob, f: JobFilters): boolean {
  if (f.salaryMin === undefined && f.salaryMax === undefined) return true;
  if (job.salary.negotiable) return f.includeNegotiable;
  const min = monthly(job.salary.min, job.salary.period);
  const max = monthly(job.salary.max, job.salary.period);
  if (f.salaryMin !== undefined && (max ?? min ?? 0) < f.salaryMin) return false;
  if (f.salaryMax !== undefined && (min ?? max ?? Infinity) > f.salaryMax) return false;
  return true;
}

function matchesText(db: MockDb, job: MockJob, q: string): boolean {
  const needle = q.toLocaleLowerCase("mn");
  const company = db.companies.find((c) => c.id === job.companyId);
  return [job.title, job.profession.label, company?.name ?? "", ...job.products.map((p) => p.label), ...job.tags.map((t) => t.label)]
    .join(" ")
    .toLocaleLowerCase("mn")
    .includes(needle);
}

function matchesTab(job: MockJob, tab: JobFilters["tab"]): boolean {
  if (tab === "new") return job.isNew;
  if (tab === "daily") return job.schedule.id === "daily";
  if (tab === "internship") return job.quick.includes("internship");
  return true;
}

export function filterJobs(db: MockDb, jobs: MockJob[], f: JobFilters, skip?: Dimension): MockJob[] {
  return jobs.filter(
    (job) =>
      (!f.q || matchesText(db, job, f.q)) &&
      (skip === "location" || f.location.length === 0 || f.location.includes(job.location.id)) &&
      (skip === "profession" || f.profession.length === 0 || f.profession.includes(job.profession.id)) &&
      (skip === "level" || f.level.length === 0 || f.level.includes(job.level.id)) &&
      (skip === "schedule" || f.schedule.length === 0 || f.schedule.includes(job.schedule.id)) &&
      (skip === "quick" || f.quick.every((id) => job.quick.includes(id))) &&
      (skip === "tab" || matchesTab(job, f.tab)) &&
      matchesSalary(job, f),
  );
}

function countBy(jobs: MockJob[], ids: string[], pick: (job: MockJob) => string | string[]): { id: string; count: number }[] {
  return ids.map((id) => ({
    id,
    count: jobs.filter((job) => {
      const value = pick(job);
      return Array.isArray(value) ? value.includes(id) : value === id;
    }).length,
  }));
}

function salaryValue(job: MockJob): number {
  if (job.salary.negotiable) return -1;
  return monthly(job.salary.max ?? job.salary.min, job.salary.period) ?? -1;
}

function listJobs(ctx: MockContext): Response {
  const { db, query } = ctx;
  const fields: Record<string, string> = {};
  const q = query.get("q")?.trim();
  if (q && q.length > 100) fields.q = MSG.tooLong(100);
  const filters: JobFilters = {
    q: q || undefined,
    location: queryList(query, "location"),
    profession: queryList(query, "profession"),
    level: queryList(query, "level"),
    schedule: queryList(query, "schedule"),
    quick: queryList(query, "quick"),
    salaryMin: queryInt(query, "salaryMin", fields),
    salaryMax: queryInt(query, "salaryMax", fields),
    includeNegotiable: queryBool(query, "includeNegotiable", true),
    tab: queryEnum(query, "tab", TABS, fields) ?? "all",
  };
  if (filters.salaryMin !== undefined && filters.salaryMax !== undefined && filters.salaryMin > filters.salaryMax) {
    fields.salaryMin = "Доод цалин дээд цалингаас их байна.";
  }
  const sort = queryEnum(query, "sort", SORTS, fields) ?? "newest";
  const paging = pageParams(query, fields);
  assertNoFieldErrors(fields);

  const base = ctx.empty ? [] : openJobs(db);
  const result = filterJobs(db, base, filters).sort(sort === "salary" ? (a, b) => salaryValue(b) - salaryValue(a) || byPostedDesc(a, b) : byPostedDesc);
  const tx = db.taxonomies;
  const ids = (list: { id: string }[]) => list.map((item) => item.id);
  const page = paginate(result, paging);
  const body: JobListPage = {
    ...page,
    items: page.items.map((job) => toJob(db, job)),
    facets: {
      professions: countBy(filterJobs(db, base, filters, "profession"), ids(tx.professions), (job) => job.profession.id),
      locations: countBy(filterJobs(db, base, filters, "location"), ids(tx.locations), (job) => job.location.id),
      levels: countBy(filterJobs(db, base, filters, "level"), ids(tx.levels), (job) => job.level.id),
      schedules: countBy(filterJobs(db, base, filters, "schedule"), ids(tx.schedules), (job) => job.schedule.id),
      quickFilters: countBy(filterJobs(db, base, filters, "quick"), ids(tx.quickFilters), (job) => job.quick),
      tabs: TABS.map((tab) => ({ id: tab, count: filterJobs(db, base, filters, "tab").filter((job) => matchesTab(job, tab)).length })),
    },
    stats: {
      openJobs: base.length,
      companies: new Set(base.map((job) => job.companyId)).size,
    },
  };
  return json(body);
}

function findVisibleJob(ctx: MockContext): MockJob {
  const job = jobById(ctx.db, ctx.params.id);
  if (!job) throw notFound("Зар олдсонгүй.");
  if (isJobViewable(job)) return job;
  const owner = ctx.user?.role === "employer" && ctx.user.companyId === job.companyId;
  if (!owner) throw notFound("Зар олдсонгүй.");
  return job;
}

export const publicRoutes: MockRoutes = {
  "GET /taxonomies": ({ db }) => json(db.taxonomies),

  "GET /jobs": listJobs,

  "GET /jobs/{id}": (ctx) => json(toJobDetail(ctx.db, findVisibleJob(ctx), ctx.user)),

  "GET /jobs/{id}/similar": (ctx) => {
    const job = jobById(ctx.db, ctx.params.id);
    if (!job || !isJobViewable(job)) throw notFound("Зар олдсонгүй.");
    const items = ctx.empty
      ? []
      : openJobs(ctx.db)
          .filter((other) => other.id !== job.id && (other.profession.id === job.profession.id || other.location.id === job.location.id || other.level.id === job.level.id))
          .sort(byPostedDesc)
          .slice(0, 4);
    return json({ items: items.map((other) => toJob(ctx.db, other)) });
  },

  "POST /jobs/{id}/reports": async (ctx) => {
    const job = jobById(ctx.db, ctx.params.id);
    if (!job || !isJobPublic(job)) throw notFound("Зар олдсонгүй.");
    const form = new FormCheck(asObject(await ctx.body()));
    const reason = form.oneOf("reason", ["payment_demand", "fake", "discrimination", "other"] as const, "Шалтгаанаа сонгоно уу.");
    const details = form.text("details", { max: 1000 });
    form.done();
    const report = {
      id: nextId(ctx.db, "report-item"),
      reason: reason!,
      details,
      createdAt: new Date(ctx.now).toISOString(),
      reporterRole: (ctx.user?.role === "seeker" || ctx.user?.role === "employer" ? ctx.user.role : "guest") as "seeker" | "employer" | "guest",
    };
    const open = ctx.db.reports.find((c) => c.jobId === job.id && c.status === "new");
    if (open) open.reports.unshift(report);
    else ctx.db.reports.unshift({ id: nextId(ctx.db, "report"), jobId: job.id, status: "new", decision: null, replyToReporters: null, reports: [report] });
    return json({ id: report.id }, 201);
  },

  "GET /companies/featured": ({ db, empty }) =>
    json({
      items: (empty ? [] : db.companies)
        .filter((company) => company.featuredRank !== null && company.verificationStatus === "verified")
        .sort((a, b) => (a.featuredRank ?? 0) - (b.featuredRank ?? 0))
        .map((company) => toCompanySummary(db, company)),
    }),

  "GET /companies/{slug}": (ctx) => {
    const company = ctx.db.companies.find((c) => c.slug === ctx.params.slug && c.verificationStatus === "verified");
    if (!company) throw notFound("Байгууллага олдсонгүй.");
    return json(toCompanyDetail(ctx.db, company, ctx.user));
  },
};
