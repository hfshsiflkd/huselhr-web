/**
 * Зарын JobPosting JSON-LD (schema.org, Google Job Posting). Зөвхөн нээлттэй зард гаргана: хаагдсан,
 * түр зогссон зарыг хайлтын илэрцээс хасна (Google-ийн зөвлөмж).
 */
import type { components } from "@/lib/api/schema";
import { jobPath } from "@/lib/jobs/view";

type JobDetail = components["schemas"]["JobDetail"];

/** `schedules` id → schema.org employmentType. Мэдэгдэхгүй id бол OTHER. */
const EMPLOYMENT_TYPES: Record<string, string> = {
  "full-time": "FULL_TIME",
  "part-time": "PART_TIME",
  daily: "PER_DIEM",
  seasonal: "TEMPORARY",
};

export function employmentType(scheduleId: string): string {
  return EMPLOYMENT_TYPES[scheduleId] ?? "OTHER";
}

/** Тайлбар: 5 хэсгийн текстийг мөр мөрөөр (HTML биш, `<` орлуулна). */
export function jobDescription(job: JobDetail): string {
  const lines: string[] = [];
  const info = [
    job.salesChannel && `Борлуулалтын суваг: ${job.salesChannel.label}`,
    job.products.length > 0 && `Бүтээгдэхүүн: ${job.products.map((p) => p.label).join(", ")}`,
    job.serviceArea && `Үйлчлэх бүс: ${job.serviceArea}`,
    job.workHours && `Ажлын хуваарь: ${job.workHours}`,
  ].filter((line): line is string => typeof line === "string");
  if (info.length) lines.push("Ажлын байрны мэдээлэл", ...info);
  if (job.duties.length) lines.push("Гүйцэтгэх үүрэг", ...job.duties.map((d) => `• ${d}`));
  if (job.requirements.length) lines.push("Тавигдах шаардлага", ...job.requirements.map((r) => `• ${r}`));
  if (job.bonus) lines.push(`Урамшуулал: ${job.bonus}`);
  if (job.benefits.length) lines.push(`Нэмэлт хангамж: ${job.benefits.map((b) => b.label).join(", ")}`);
  return lines.join("\n");
}

export type JobPostingJsonLd = Record<string, unknown>;

/**
 * title, description, datePosted, validThrough, employmentType, hiringOrganization, jobLocation,
 * baseSalary (MNT; «Цалин тохиролцоно» бол хасна).
 */
/** Лого нь http(s) хаяг байх ёстой (Google): data: URI, буруу хаягийг хасна. */
function logoField(logoUrl: string | null, siteUrl: string): { logo?: string } {
  if (!logoUrl) return {};
  try {
    const url = new URL(logoUrl, siteUrl);
    return url.protocol === "https:" || url.protocol === "http:" ? { logo: url.toString() } : {};
  } catch {
    return {};
  }
}

export function buildJobPostingJsonLd(job: JobDetail, siteUrl: string): JobPostingJsonLd | null {
  if (job.status !== "open" || !job.postedAt) return null;
  const url = new URL(jobPath(job), siteUrl).toString();
  const ld: JobPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: jobDescription(job),
    datePosted: job.postedAt,
    employmentType: employmentType(job.schedule.id),
    hiringOrganization: {
      "@type": "Organization",
      name: job.company.name,
      ...logoField(job.company.logoUrl, siteUrl),
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location.label,
        addressCountry: "MN",
      },
    },
    totalJobOpenings: job.headcount,
    url,
  };
  if (job.expiresAt) ld.validThrough = job.expiresAt;
  const { salary } = job;
  if (!salary.negotiable && (salary.min !== null || salary.max !== null)) {
    const value: Record<string, unknown> = {
      "@type": "QuantitativeValue",
      unitText: salary.period === "day" ? "DAY" : "MONTH",
    };
    if (salary.min !== null && salary.max !== null) {
      value.minValue = salary.min;
      value.maxValue = salary.max;
    } else {
      value.value = salary.min ?? salary.max;
    }
    ld.baseSalary = { "@type": "MonetaryAmount", currency: "MNT", value };
  }
  return ld;
}

/** `<script type="application/ld+json">`-д аюулгүй мөр (Next.js JSON-LD guide: `<` → <). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
