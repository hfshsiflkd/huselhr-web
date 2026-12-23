/**
 * Зарын өгөгдлийг дэлгэцийн утга руу хөрвүүлэх цэвэр функцууд (server ба client хоёуланд).
 */
import type { components } from "@/lib/api/schema";
import { formatRelativeDate } from "@/lib/format/date";
import type { JobCardProps } from "@/components/ui/JobCard";

export type Job = components["schemas"]["Job"];
export type JobDetail = components["schemas"]["JobDetail"];
export type CompanySummary = components["schemas"]["CompanySummary"];

/** `/jobs/1001-hudaldaany-tuluulugch-jijiglen` */
export function jobPath(job: Pick<Job, "id" | "slug">): string {
  return `/jobs/${job.id}-${job.slug}`;
}

export function companyPath(company: Pick<CompanySummary, "slug">): string {
  return `/companies/${company.slug}`;
}

export interface IdSlug {
  id: string;
  /** Хоосон байж болно (`/jobs/1001`). */
  slug: string;
}

/**
 * `[idSlug]` сегментийг задлана: эхний «-» хүртэл id (үсэг, тоо), үлдсэн нь slug.
 * Буруу хэлбэр (хоосон, id-гүй, зөвшөөрөгдөөгүй тэмдэгт) бол `null` → 404.
 */
export function parseIdSlug(segment: string): IdSlug | null {
  let value: string;
  try {
    value = decodeURIComponent(segment).trim();
  } catch {
    return null;
  }
  const match = /^([A-Za-z0-9]{1,32})(?:-(.*))?$/.exec(value);
  if (!match) return null;
  return { id: match[1], slug: match[2] ?? "" };
}

/** Slug тохирохгүй бол canonical руу чиглүүлэх ёстой эсэх. */
export function needsCanonicalRedirect(parsed: IdSlug, job: Pick<Job, "slug">): boolean {
  return parsed.slug !== job.slug;
}

/** Жагсаалтын мөрийн мета: «Баянзүрх дүүрэг · 7 хоногт 5 өдөр · Гадуур · Бүтэн цагийн». */
export function jobMeta(job: Pick<Job, "location" | "workDays" | "workMode" | "schedule">): string[] {
  return [job.location.label, workDaysLabel(job.workDays.label), job.workMode.label, job.schedule.label].filter(Boolean);
}

/** «5 өдөр» → «7 хоногт 5 өдөр» (Pub-Home картын мета). «Ээлжийн хуваариар» хэвээр. */
export function workDaysLabel(label: string): string {
  return /^\d+ өдөр$/.test(label) ? `7 хоногт ${label}` : label;
}

/** Мөрийн таг: түвшин, дараа нь зарын таг («Жижиглэн буюу дүүрэг»). */
export function jobTags(job: Pick<Job, "level" | "tags">): string[] {
  return [job.level.label, ...job.tags.map((tag) => tag.label)];
}

/** `JobCard`-ийн props (хадгалах, анкет илгээх слотыг дуудагч өгнө). */
export function toJobCardProps(job: Job, now: number): JobCardProps {
  return {
    title: job.title,
    href: jobPath(job),
    company: {
      name: job.company.name,
      logoSrc: job.company.logoUrl ?? undefined,
      supporterSince: job.company.supporterSince ?? undefined,
      openJobs: job.company.openJobsCount,
    },
    salary: job.salary,
    dateLabel: job.postedAt ? formatRelativeDate(job.postedAt, now) : "",
    meta: jobMeta(job),
    tags: jobTags(job),
    urgent: job.urgent,
    isNew: job.isNew,
    state: job.status === "open" ? (job.viewer?.applied ? "applied" : "open") : "closed",
  };
}

/**
 * Зарын дэлгэрэнгүйн төлөв: нээлттэй, хаагдсан (ажилтнаа авсан / гараар), хугацаа дууссан, түр зогссон.
 * `pending`, `rejected`-ийг зөвхөн эзэн нь харна (State-Job-Pending).
 */
export type JobAvailability = "open" | "closed" | "expired" | "paused" | "pending" | "rejected";

export function jobAvailability(job: Pick<Job, "status" | "closeReason">): JobAvailability {
  if (job.status === "paused" || job.status === "pending" || job.status === "rejected") return job.status;
  if (job.status === "closed") return job.closeReason === "expired" ? "expired" : "closed";
  return "open";
}
