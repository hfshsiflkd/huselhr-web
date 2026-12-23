/** Горилогчийн мэдээллийг ажил олгогчид харуулах цэвэр функцүүд: нууцлал, мета мөр, шат (кэшийн optimistic). */
import type { ApplicationStatus } from "@/components/ui/StatusBadge";
import { getInitials } from "@/components/ui/CompanyLogo";
import type { CandidateCard, CandidateDetail, EmployerApplicationPage } from "@/lib/api/schema";

export interface CandidateIdentity {
  /** Нэр, эсвэл холбоо барих мэдээлэл нуугдсан бол мэргэжил. */
  title: string;
  initials: string;
  phone: string | null;
}

const occupation = (candidate: CandidateCard) => candidate.desiredOccupations.join(", ");

/**
 * Нууцлал: `contactVisible` false бол нэр, утас хариунд андуурч ирсэн ч ашиглахгүй (дэлгэцэд ч, DOM-д ч гарахгүй).
 * Сангийн карт (`CandidateCard`) үргэлж нэргүй.
 */
export function candidateIdentity(candidate: CandidateCard | CandidateDetail): CandidateIdentity {
  const visible = "contactVisible" in candidate && candidate.contactVisible;
  const title = (visible && candidate.name) || occupation(candidate) || "Горилогч";
  return { title, initials: getInitials(title), phone: visible ? candidate.phone : null };
}

export const profileTypeLabel = (type: CandidateCard["profileType"]) => (type === "full" ? "Бүрэн анкет" : "Товч бүртгэл");

/** Ирсэн өргөдөл: «Мэргэжил · туршлага · байршил · анкетын төрөл». */
export function applicationMeta(candidate: CandidateCard): string[] {
  return [occupation(candidate), candidate.experience.label, candidate.location.label, profileTypeLabel(candidate.profileType)].filter(Boolean);
}

/** Горилогчийн сан: «туршлага · байршил · Ажилд орох: Яаралтай · анкетын төрөл» (мэргэжил нь гарчигт). */
export function poolMeta(candidate: CandidateCard): string[] {
  const start = candidate.startTiming;
  return [
    candidate.experience.label,
    candidate.location.label,
    start && (start.id === "urgent" ? `Ажилд орох: ${start.label}` : start.label),
    profileTypeLabel(candidate.profileType),
  ].filter((part): part is string => Boolean(part));
}

/** Ажил олгогчийн сонгох шат (Dlg-Cand). `withdrawn` нь горилогчийн шийдвэр. */
export const STAGES = ["new", "seen", "interview", "selected", "rejected"] as const;
export type Stage = (typeof STAGES)[number];

export function applicationStatus(page: EmployerApplicationPage | undefined, id: string): ApplicationStatus | undefined {
  return page?.items.find((item) => item.id === id)?.status;
}

/** Жагсаалтын кэшид нэг өргөдлийн шат, табын тоог шилжүүлнэ. Мөр байхгүй бол өөрчлөхгүй. */
export function withStage(page: EmployerApplicationPage, id: string, status: ApplicationStatus): EmployerApplicationPage {
  const from = applicationStatus(page, id);
  if (!from || from === status) return page;
  return {
    ...page,
    items: page.items.map((item) => (item.id === id ? { ...item, status, isNew: status === "new" } : item)),
    counts: { ...page.counts, [from]: Math.max(0, page.counts[from] - 1), [status]: page.counts[status] + 1 },
  };
}
