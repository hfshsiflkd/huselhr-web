/** Админы ажлын дараалал: төрөл бүрийн хаяг, үйлдэл, гарчиг, төлөв (Admin-Home). */
import type { TagTone } from "@/components/ui/Tag";
import { JOB_STATUSES } from "@/components/ui/StatusBadge";
import type { AdminQueueItem, AdminQueueType, ReportReason, SpecialRequestStage } from "@/lib/api/schema";

interface Section {
  path: string;
  label: string;
  /** Мөрийн үйлдэл («Хянах»). */
  action: string;
  /** Төлөвийг хадгалах URL-ийн түлхүүр ба анхдагч утга. */
  filter?: { key: string; fallback: string };
}

export const SECTIONS: Record<AdminQueueType, Section> = {
  org_verification: { path: "/admin/orgs", label: "Байгууллага баталгаажуулах", action: "Залгах", filter: { key: "status", fallback: "pending" } },
  job_review: { path: "/admin/jobs", label: "Зар хянах", action: "Хянах" },
  report: { path: "/admin/reports", label: "Сэжигтэй зарын мэдээлэл", action: "Шалгах", filter: { key: "status", fallback: "new" } },
  message: { path: "/admin/messages", label: "Мессеж", action: "Хариулах" },
  special_request: { path: "/admin/special", label: "Тусгай үйлчилгээ", action: "Нээх", filter: { key: "status", fallback: "active" } },
};

export const REQUESTERS = { seeker: "Ажил горилогч", employer: "Ажил олгогч" } as const;

export const STAGES: Record<SpecialRequestStage, string> = {
  registered: "Бүртгэсэн",
  conflict_check: "Зөрчил шалгаж буй",
  matching: "Тулгаж буй",
  talking: "Ярилцаж буй",
  meeting: "Уулзуулж буй",
};

/** Мэдээллийн шалтгаан: хүснэгтэд богино, дэлгэрэнгүйд бүтэн (Admin-Reports, Dlg-Report). */
export const REPORT_REASONS: Record<ReportReason, { short: string; label: string }> = {
  payment_demand: { short: "Төлбөр шаардсан", label: "Төлбөр, мөнгө шаардсан" },
  fake: { short: "Хуурамч зар", label: "Хуурамч зар, байгууллага" },
  discrimination: { short: "Ялгаварласан", label: "Ялгаварлан гадуурхсан шаардлага" },
  other: { short: "Бусад", label: "Бусад" },
};

/** Admin-Home, Admin-Reports: «“Промоутер” зарт төлбөр шаардсан». */
const REPORT_TITLES: Record<ReportReason, (job: string) => string> = {
  payment_demand: (job) => `${job} зарт төлбөр шаардсан`,
  fake: (job) => `${job} зарыг хуурамч гэж мэдээлсэн`,
  discrimination: (job) => `${job} зарт ялгаварласан шаардлага тавьсан`,
  other: (job) => `${job} зарын талаар мэдээлсэн`,
};

export function reportTitle(reason: ReportReason, jobTitle: string): string {
  return REPORT_TITLES[reason](`«${jobTitle}»`);
}

export function queueTitle(item: AdminQueueItem): string {
  if (item.report) return reportTitle(item.report.reason, item.title);
  if (item.specialRequest) return item.specialRequest.professionLabel;
  return item.title;
}

/** «Зар хянах · ЗХ-[КОД]», «Сэжигтэй зарын мэдээлэл · 2 удаа», «Мессеж · Ажил олгогч». */
export function queueCaption(item: AdminQueueItem): string {
  const requester = item.requesterType && REQUESTERS[item.requesterType];
  const detail = {
    org_verification: item.subtitle,
    job_review: item.code,
    report: item.count && `${item.count} удаа`,
    message: requester,
    special_request: [item.code, requester].filter(Boolean).join(" · "),
  }[item.type];
  return [SECTIONS[item.type].label, detail].filter(Boolean).join(" · ");
}

/** Дэлгэрэнгүйн хаяг. Зөвхөн id, төлөв, хуудас: нэр, утас, регистр URL-д орохгүй. */
export function queueHref(item: Pick<AdminQueueItem, "type" | "status" | "targetId">, page = 1): string {
  const { path, filter } = SECTIONS[item.type];
  const query = new URLSearchParams();
  if (filter && item.status !== filter.fallback) query.set(filter.key, item.status);
  if (item.type === "message" && item.status !== "unanswered") query.set("filter", "all");
  if (page > 1) query.set("page", String(page));
  query.set("id", item.targetId);
  return `${path}?${query}`;
}

const STATUSES: Partial<Record<AdminQueueType, Record<string, { tone: TagTone; label: string }>>> = {
  job_review: JOB_STATUSES,
  org_verification: {
    pending: { tone: "new", label: "Шинэ" },
    verified: { tone: "ok", label: "Баталгаажсан" },
    rejected: { tone: "bad", label: "Татгалзсан" },
  },
  report: { new: { tone: "bad", label: "Шинэ" }, resolved: { tone: "ok", label: "Шийдсэн" } },
  message: {
    unanswered: { tone: "default", label: "Хариулаагүй" },
    answered: { tone: "ok", label: "Хариулсан" },
    resolved: { tone: "ok", label: "Шийдсэн" },
  },
};

export function queueStatus(item: AdminQueueItem): { tone: TagTone; label: string } {
  if (item.specialRequest) return item.status === "closed" ? { tone: "outline", label: "Хаагдсан" } : { tone: "info", label: STAGES[item.specialRequest.stage] };
  return STATUSES[item.type]?.[item.status] ?? { tone: "default", label: item.status };
}
