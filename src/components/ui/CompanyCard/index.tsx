import Link from "next/link";
import type { ReactNode } from "react";
import { Award, Check, Plus } from "lucide-react";
import { cx } from "@/lib/cx";
import { Button, type ButtonProps } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";

/** «3 нээлттэй зар»; 0 бол «Одоогоор нээлттэй зар алга» (CompanyCard README). */
export function formatOpenJobs(count: number): string {
  const n = Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
  return n > 0 ? `${n} нээлттэй зар` : "Одоогоор нээлттэй зар алга";
}

/** Дэмжигч байгууллагын таг «Дэмжигч · 2025 оноос». Энгийн байгууллагад харуулахгүй. */
export function SupporterTag({ since }: { since: number | string }) {
  return (
    <Tag tone="supporter" icon={Award}>
      {`Дэмжигч · ${since} оноос`}
    </Tag>
  );
}

export interface FollowButtonProps
  extends Omit<ButtonProps, "variant" | "pressed" | "icon" | "children" | "loadingText" | "block"> {
  /** «Дагах» ↔ «Дагаж байна» + `aria-pressed`. */
  following: boolean;
  /** Дүрстэй (`plus` / `check`): байгууллагын хуудасны толгой, «Хадгалсан» хуудас. */
  withIcon?: boolean;
  /** Байгууллагын хуудасны толгойд гол үйлдэл (`hr-btn--pri`). Дагасны дараа `sec`. */
  primary?: boolean;
}

/**
 * Дагах товч (`hr-btn--sec`, анхдагч sm). Server/client аль алинд нь ажиллана: дарах үйлдэл (`onClick`)-ийг
 * client талын эх компонент өгнө. Дүрсийг children-ээр зурдаг тул server-ээс дамжуулахад аюулгүй.
 */
export function FollowButton({ following, withIcon = false, primary = false, size = "sm", ...rest }: FollowButtonProps) {
  return (
    <Button {...rest} variant={primary && !following ? "pri" : "sec"} size={size} pressed={following} loadingText="Дагах">
      {withIcon && <Icon icon={following ? Check : Plus} />}
      {following ? "Дагаж байна" : "Дагах"}
    </Button>
  );
}

interface CompanyMetaInput {
  /** Нээлттэй зарын тоо. */
  openJobs: number;
  /** Дэмжигч болсон он. Байхгүй бол дэмжигч биш. */
  supporterSince?: number | string;
}

export interface CompanyCardProps extends CompanyMetaInput {
  /** Байгууллагын нэр (2 мөр хүртэл, дараа нь «…»). */
  name: string;
  /** Байгууллагын хуудас. */
  href: string;
  logoSrc?: string;
  /** Мета мөрийн нэмэлт («Шинэ зар гарвал мэдэгдэнэ»). */
  note?: string;
  /** rail: хажуу баганын мөр, үйлдэл нэрийн ДООР (нарийн баганад нэр шахагдахгүй). */
  variant?: "default" | "rail";
  /** Үйлдэл: ихэвчлэн `<FollowButton following={…} onClick={…} />` (client талд). */
  action?: ReactNode;
}

/** «3 нээлттэй зар · Дэмжигч 2025 оноос · …» */
export function formatCompanyMeta({ openJobs, supporterSince, note }: CompanyMetaInput & { note?: string }): string {
  return [formatOpenJobs(openJobs), supporterSince !== undefined && `Дэмжигч ${supporterSince} оноос`, note]
    .filter(Boolean)
    .join(" · ");
}

/** Байгууллагын мөр (`hr-company`): лого 40, нэр (холбоос), мета, үйлдэл. */
export function CompanyCard({ name, href, logoSrc, openJobs, supporterSince, note, variant = "default", action }: CompanyCardProps) {
  const rail = variant === "rail";
  return (
    <div className={cx("hr-company", rail && "hr-company--rail")}>
      <CompanyLogo name={name} src={logoSrc} size={40} decorative />
      <div className="hr-company__body">
        <Link className="hr-company__name" href={href}>
          {name}
        </Link>
        <div className="hr-company__meta">{formatCompanyMeta({ openJobs, supporterSince, note })}</div>
        {rail && action}
      </div>
      {!rail && action}
    </div>
  );
}

export interface CompanyHeadProps extends CompanyMetaInput {
  name: string;
  logoSrc?: string;
  /** Үйл ажиллагааны чиглэл, байршил … (« · »-аар холбоно). */
  meta?: string[];
  /** Ихэвчлэн `<FollowButton size="md" withIcon … />`. */
  action?: ReactNode;
}

/**
 * Байгууллагын хуудасны толгой (`hr-company-head`): лого 64, h1 нэр, мета, таг, дагах товч.
 * Карт (`hr-card hr-card--pad`)-ыг хуудас өгнө.
 */
export function CompanyHead({ name, logoSrc, meta = [], openJobs, supporterSince, action }: CompanyHeadProps) {
  return (
    <div className="hr-company-head">
      <CompanyLogo name={name} src={logoSrc} size={64} decorative />
      <div className="hr-x-company-head-body">
        <h1 className="hr-company-head__name">{name}</h1>
        {meta.length > 0 && <div className="hr-company__meta">{meta.join(" · ")}</div>}
        <div className="hr-x-company-head-tags">
          {supporterSince !== undefined && <SupporterTag since={supporterSince} />}
          <Tag>{formatOpenJobs(openJobs)}</Tag>
        </div>
      </div>
      {action}
    </div>
  );
}
