import Link from "next/link";
import type { ReactNode } from "react";
import { Bookmark, Check } from "lucide-react";
import { cx } from "@/lib/cx";
import type { Salary } from "@/lib/format/salary";
import { ButtonDone, ButtonLink } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { SupporterTag, formatOpenJobs } from "@/components/ui/CompanyCard";
import { Icon } from "@/components/ui/Icon";
import { IconButton, type IconButtonProps } from "@/components/ui/IconButton";
import { SalaryRange } from "@/components/ui/SalaryRange";
import { Tag } from "@/components/ui/Tag";

/** Зарын жагсаалтын контейнер (`hr-card hr-joblist`). Мөр бүр `JobCard`. */
export function JobList({ children }: { children: ReactNode }) {
  return <div className="hr-card hr-joblist">{children}</div>;
}

export interface JobSaveButtonProps extends Omit<IconButtonProps, "icon" | "label" | "pressed" | "badge"> {
  /** Хадгалсан: `aria-pressed="true"`, дүрс дүүрнэ. Нэр «Зар хадгалах» хэвээр (төлвийг aria-pressed хэлнэ). */
  saved: boolean;
}

/**
 * Зар хадгалах товч (`hr-iconbtn`, bookmark). Server/client аль алинд нь ажиллана:
 * `onClick`-ийг client талын эх компонент өгөөд `JobCard`-ийн `save`-д тавина.
 */
export function JobSaveButton({ saved, ...rest }: JobSaveButtonProps) {
  return <IconButton {...rest} icon={Bookmark} label="Зар хадгалах" pressed={saved} />;
}

export interface JobCardCompany {
  /** Орлуулагчийг хэвээр дамжуулна (`[БАЙГУУЛЛАГЫН НЭР]`). */
  name: string;
  logoSrc?: string;
  /** Дэмжигч болсон он → «Дэмжигч · 2025 оноос» таг. Байхгүй бол таггүй. */
  supporterSince?: number | string;
  /** Байгууллагын нээлттэй зарын тоо → «3 нээлттэй зар» (`hr-muted`, утсанд нуугдана). 0 эсвэл байхгүй бол харуулахгүй. */
  openJobs?: number;
}

/**
 * open: «Анкет илгээх» (`applyAction` эсвэл `applyHref`).
 * applied: «Илгээсэн» (`hr-btn--done`).
 * closed: хаагдсан эсвэл түр зогссон (`is-closed`, «Хаагдсан» таг, «Зар хаагдсан» `aria-disabled`).
 */
export type JobCardState = "open" | "applied" | "closed";

export interface JobCardProps {
  headingLevel?: 2 | 3;
  title: string;
  /** Зарын дэлгэрэнгүй. */
  href: string;
  company: JobCardCompany;
  salary: Salary;
  /** Урьдчилан форматласан огноо («Өнөөдөр», «2 хоногийн өмнө», «2026.12.04»). */
  dateLabel: string;
  /** Байршил, ажлын хуваарь, нөхцөл … (« · »-аар холбоно). */
  meta: string[];
  /** Ур чадвар, түвшин, салбарын таг. */
  tags?: string[];
  /** «Яаралтай» таг. */
  urgent?: boolean;
  /** «Шинэ» таг. */
  isNew?: boolean;
  /** Үзсэн (`is-viewed`): гарчиг `link-visited` + «Үзсэн · » текст (зөвхөн өнгө биш). */
  viewed?: boolean;
  state?: JobCardState;
  /**
   * Нээлттэй үеийн «Анкет илгээх» товч (client талд: Dlg-Apply нээх).
   * Жагсаалтад `sec`: `<Button variant="sec">Анкет илгээх</Button>`. `applyHref`-ээс давуу.
   */
  applyAction?: ReactNode;
  /** `applyAction` байхгүй бол «Анкет илгээх» холбоос (`<a class="hr-btn hr-btn--sec">`). */
  applyHref?: string;
  /** Хадгалах товч: `<JobSaveButton saved={…} onClick={…} />` (client талд). */
  save?: ReactNode;
}

function JobAction({ state, applyAction, applyHref }: Pick<JobCardProps, "state" | "applyAction" | "applyHref">) {
  if (state === "closed") {
    return (
      <span className="hr-btn hr-btn--sec" aria-disabled="true">
        Зар хаагдсан
      </span>
    );
  }
  if (state === "applied") {
    return (
      <ButtonDone>
        <Icon icon={Check} />
        Илгээсэн
      </ButtonDone>
    );
  }
  if (applyAction) return applyAction;
  if (applyHref) {
    return (
      <ButtonLink variant="sec" href={applyHref}>
        Анкет илгээх
      </ButtonLink>
    );
  }
  return null;
}

/**
 * Зарын жагсаалтын мөр (`article.hr-job`). Server Component: интерактив хэсэг (хадгалах, Анкет илгээх цонх)
 * нь `save`, `applyAction` слотоор client талаас ирнэ.
 */
export function JobCard({
  headingLevel = 3,
  title,
  href,
  company,
  salary,
  dateLabel,
  meta,
  tags = [],
  urgent = false,
  isNew = false,
  viewed = false,
  state = "open",
  applyAction,
  applyHref,
  save,
}: JobCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const closed = state === "closed";
  return (
    <article className={cx("hr-job", viewed && "is-viewed", closed && "is-closed")}>
      <CompanyLogo name={company.name} src={company.logoSrc} decorative />
      <div className="hr-job__body">
        <div className="hr-job__top">
          <Heading className="hr-job__title">
            {viewed && <span className="hr-job__seen">{"Үзсэн · "}</span>}
            <Link href={href}>{title}</Link>
            <span className="hr-job__flags">
              {closed ? (
                <Tag size="sm">Хаагдсан</Tag>
              ) : (
                <>
                  {urgent && (
                    <Tag tone="urgent" size="sm">
                      Яаралтай
                    </Tag>
                  )}
                  {isNew && (
                    <Tag tone="new" size="sm">
                      Шинэ
                    </Tag>
                  )}
                </>
              )}
            </span>
          </Heading>
          {save}
        </div>
        <div className="hr-job__co">
          <span className="hr-x-job-company">{company.name}</span>
          {company.supporterSince !== undefined && <SupporterTag since={company.supporterSince} />}
          {company.openJobs !== undefined && company.openJobs > 0 && (
            <span className="hr-muted">{formatOpenJobs(company.openJobs)}</span>
          )}
        </div>
        <div className="hr-job__pay">
          <SalaryRange salary={salary} />
          <span className="hr-job__date">{dateLabel}</span>
        </div>
        {meta.length > 0 && <div className="hr-job__meta">{meta.join(" · ")}</div>}
        <div className="hr-job__foot">
          <div className="hr-job__tags">
            {tags.map((tag, i) => (
              <Tag key={`${i}-${tag}`}>{tag}</Tag>
            ))}
          </div>
          <JobAction state={state} applyAction={applyAction} applyHref={applyHref} />
        </div>
      </div>
    </article>
  );
}
