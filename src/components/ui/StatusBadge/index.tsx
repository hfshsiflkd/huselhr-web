import { Tag, type TagTone } from "@/components/ui/Tag";

/**
 * Төлвийн зураглал: design/design-system/content.md «Өргөдлийн төлөв», components/StatusBadge/README.md.
 * Нэг төлөв хоёр талд ИЖИЛ өнгөтэй, текст нь тухайн хэрэглэгчийн өнцгөөс.
 * Шинэ төлөв нэмэхэд хоёр талын текстийг хамт нэмнэ. Текстгүй өнгөт цэг хэрэглэхгүй.
 */

/** Өргөдлийн төлөв (ажил олгогч ↔ горилогч). */
export type ApplicationStatus = "new" | "seen" | "interview" | "selected" | "rejected" | "withdrawn";
export type StatusSide = "employer" | "seeker";

export interface ApplicationStatusEntry {
  tone: TagTone;
  employer: string;
  /** Горилогчид «Татгалзсан» гэж бичихгүй («Саналаас татгалзлаа»-тай андуурагдана). */
  seeker: string;
  /** Горилогчийн явцын мөрийн алхам (content.md). Шийдэгдэх хүртэл 4 дэх алхам «Шийдвэр». */
  progress: string | null;
}

export const APPLICATION_STATUSES: Readonly<Record<ApplicationStatus, ApplicationStatusEntry>> = {
  new: { tone: "new", employer: "Шинэ", seeker: "Илгээсэн", progress: "Илгээсэн" },
  seen: { tone: "default", employer: "Үзсэн", seeker: "Үзсэн", progress: "Үзсэн" },
  interview: { tone: "warn", employer: "Ярилцлага", seeker: "Ярилцлагад урьсан", progress: "Ярилцлага" },
  selected: { tone: "ok", employer: "Сонгосон", seeker: "Сонгогдсон", progress: "Сонгогдсон" },
  rejected: { tone: "bad", employer: "Татгалзсан", seeker: "Сонгогдоогүй", progress: "Сонгогдоогүй" },
  withdrawn: { tone: "outline", employer: "Горилогч буцаасан", seeker: "Буцаасан", progress: null },
};

/**
 * Зарын харагдах төлөв (ажил олгогч, админ). Түлхүүр нь contracts/openapi.yaml-ийн `EmployerJobStatus`
 * (draft, open, pending, paused, closed, rejected). «Хугацаа дууссан» нь гэрээнд `closed` + `closeReason: expired`
 * тул `jobDisplayStatus()`-оор гаргана. «Ноорог»-ийн өнгө design-д байхгүй: «Түр зогссон» шиг `default`.
 */
export type JobStatus = "draft" | "open" | "pending" | "paused" | "closed" | "rejected" | "expired";

export interface StatusEntry {
  tone: TagTone;
  label: string;
}

export const JOB_STATUSES: Readonly<Record<JobStatus, StatusEntry>> = {
  draft: { tone: "default", label: "Ноорог" },
  open: { tone: "ok", label: "Нийтлэгдсэн" },
  pending: { tone: "warn", label: "Хянагдаж байна" },
  paused: { tone: "default", label: "Түр зогссон" },
  closed: { tone: "outline", label: "Хаагдсан" },
  rejected: { tone: "bad", label: "Буцаагдсан" },
  expired: { tone: "outline", label: "Хугацаа дууссан" },
};

/** API-ийн зар (`status`, `closeReason`) → харагдах төлөв. */
export function jobDisplayStatus(job: { status: Exclude<JobStatus, "expired">; closeReason?: string | null }): JobStatus {
  return job.status === "closed" && job.closeReason === "expired" ? "expired" : job.status;
}

/**
 * Саналын төлөв (горилогч): Шинэ санал → Хүлээн авсан / Татгалзсан / Хугацаа дууссан (content.md).
 * new, accepted өнгө нь Seeker-Offers artboard-аас. declined, expired-ийн өнгө design-д байхгүй:
 * горилогчийн өөрийн шийдвэр (withdrawn шиг) ба хугацаа дууссан зар шиг `outline`.
 */
export type OfferStatus = "new" | "accepted" | "declined" | "expired";

export const OFFER_STATUSES: Readonly<Record<OfferStatus, StatusEntry>> = {
  new: { tone: "new", label: "Шинэ санал" },
  accepted: { tone: "ok", label: "Хүлээн авсан" },
  declined: { tone: "outline", label: "Татгалзсан" },
  expired: { tone: "outline", label: "Хугацаа дууссан" },
};

export type StatusBadgeProps =
  | {
      /** Анхдагч: өргөдлийн төлөв. */
      kind?: "application";
      status: ApplicationStatus;
      /** Хэний өнцгөөс: ажил олгогч «Татгалзсан», горилогч «Сонгогдоогүй». */
      side: StatusSide;
    }
  | { kind: "job"; status: JobStatus }
  | { kind: "offer"; status: OfferStatus };

/** Төлвийн өнгө ба текст (жагсаалт, шүүлтүүр, мэдэгдэлд дахин ашиглана). */
export function getStatusBadge(props: StatusBadgeProps): StatusEntry {
  switch (props.kind) {
    case "job":
      return JOB_STATUSES[props.status];
    case "offer":
      return OFFER_STATUSES[props.status];
    default: {
      const entry = APPLICATION_STATUSES[props.status];
      return { tone: entry.tone, label: entry[props.side] };
    }
  }
}

/** Өнгө + цэг + текст (`hr-tag hr-status`). */
export function StatusBadge(props: StatusBadgeProps) {
  const { tone, label } = getStatusBadge(props);
  return (
    <Tag tone={tone} dot>
      {label}
    </Tag>
  );
}
