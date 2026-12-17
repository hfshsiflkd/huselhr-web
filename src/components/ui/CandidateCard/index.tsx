import type { ReactNode } from "react";
import { Calendar } from "lucide-react";
import { cx } from "@/lib/cx";
import { getInitials } from "@/components/ui/CompanyLogo";
import { StatusBadge, type ApplicationStatus } from "@/components/ui/StatusBadge";
import { Tag } from "@/components/ui/Tag";

export interface CandidateCardProps {
  /**
   * Горилогчийн нэр («[ОВОГ НЭР]»); Горилогчийн санд нэр нуугдсан бол мэргэжил.
   * Хувийн мэдээлэл: зөвхөн харуулна, хаана ч хадгалахгүй (storage, URL, лог).
   */
  name: string;
  /** Аватарын товчлол. Анхдагчаар нэрийн эхний 2 үгийн эхний үсэг («[ОВОГ НЭР]» → «ОН»). Зураг ашиглахгүй. */
  initials?: string;
  /** Өргөдлийн төлөв (ажил олгогчийн өнцгөөс). `new` бол `is-new`: нэр 700 жинтэй + «Шинэ». */
  status?: ApplicationStatus;
  /** Ярилцлагын огноо цаг, урьдчилан форматласан («2026.12.20 · 10:00»): outline таг, calendar дүрс. */
  interviewAt?: string;
  /** Мэргэжил · туршлага · байршил · анкетын төрөл (« · »-аар холбоно). Утасны дугаар энд ОРУУЛАХГҮЙ. */
  meta: string[];
  /** Гол шинж («Жолооны үнэмлэх B»). */
  tags?: string[];
  /** Тохирлын оноо. */
  score?: number;
  /** Үйлдэл: `<Button variant="sec" size="sm">Анкет үзэх</Button>` (client талд, Dlg-Cand нээнэ). */
  action?: ReactNode;
}

/** Ажил олгогчид харагдах горилогчийн мөр (`hr-cand`). Жагсаалтын эх элемент `hr-card`. */
export function CandidateCard({ name, initials, status, interviewAt, meta, tags = [], score, action }: CandidateCardProps) {
  return (
    <div className={cx("hr-cand", status === "new" && "is-new")}>
      <span className="hr-avatar" aria-hidden="true">
        {initials ?? getInitials(name)}
      </span>
      <div className="hr-cand__body">
        <div className="hr-cand__name">
          {name}
          {status && <StatusBadge status={status} side="employer" />}
          {interviewAt && (
            <Tag tone="outline" icon={Calendar}>
              {interviewAt}
            </Tag>
          )}
        </div>
        {meta.length > 0 && <div className="hr-cand__meta">{meta.join(" · ")}</div>}
        {tags.length > 0 && (
          <div className="hr-cand__tags">
            {tags.map((tag, i) => (
              <Tag key={`${i}-${tag}`}>{tag}</Tag>
            ))}
          </div>
        )}
      </div>
      {score !== undefined && (
        <div className="hr-cand__score">
          <b>{score}</b>
          <span>Тохирлын оноо</span>
        </div>
      )}
      {action}
    </div>
  );
}
