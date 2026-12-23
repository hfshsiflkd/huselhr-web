import {Save,Follow} from "@/components/dialogs/SaveFollow";
import {ApplyButton,ReportButton,ShareButton} from "@/components/dialogs/Actions";
import { Clock, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { SupporterTag } from "@/components/ui/CompanyCard";
import { Notice, type NoticeTone } from "@/components/ui/Notice";
import { SalaryRange } from "@/components/ui/SalaryRange";
import { Tag } from "@/components/ui/Tag";
import { cx } from "@/lib/cx";
import { formatDate, formatRelativeDate } from "@/lib/format/date";
import { formatSalaryText } from "@/lib/format/salary";
import type { EmployerJobDetail } from "@/lib/api/schema";
import { companyPath, jobAvailability, jobPath, type Job, type JobAvailability, type JobDetail } from "@/lib/jobs/view";
import styles from "./job.module.css";

interface StatusNotice {
  title: string;
  text: ReactNode;
  tone?: NoticeTone;
  icon?: LucideIcon;
}

/** Хаагдсан, хугацаа дууссан, түр зогссон зарын мэдэгдэл (Pub-Job-Closed: info, гарчиг + 1 өгүүлбэр). */
const STATUS_NOTICE: Record<Exclude<JobAvailability, "open" | "rejected">, StatusNotice> = {
  closed: {
    title: "Энэ зар хаагдсан",
    text: "Ажил олгогч ажилтнаа авсан тул зар хаагдсан. Төстэй зарыг доороос үзнэ үү.",
  },
  expired: {
    title: "Хугацаа дууссан",
    text: "Зарын хүлээн авах хугацаа дууссан. Төстэй зарыг доороос үзнэ үү.",
  },
  paused: {
    title: "Энэ зар түр зогссон",
    text: "Ажил олгогч зараа түр зогсоосон тул одоогоор өргөдөл хүлээн авахгүй. Төстэй зарыг доороос үзнэ үү.",
  },
  // State-Job-Pending: зөвхөн эзэн нь харна.
  pending: {
    tone: "warn",
    icon: Clock,
    title: "Зар хянагдаж байна",
    text: "Зуучлалын ажилтан шалгасны дараа нийтлэгдэнэ. Одоогоор зөвхөн танд харагдаж байна.",
  },
};

function rejectedNotice(job: ViewedJob): StatusNotice {
  return {
    tone: "bad",
    title: "Зар буцаагдсан",
    text: (
      <>
        {job.rejectReason && <>Шалтгаан: {job.rejectReason}. </>}Зөвхөн танд харагдаж байна.{" "}
        {job.resubmittable && <Link href={`/employer/jobs/${job.id}/edit`}>Засаад дахин илгээх</Link>}
      </>
    ),
  };
}

/** `closed` боловч ажилтнаа аваагүй (гараар, админ хаасан) үеийн ерөнхий текст. */
const CLOSED_OTHER: StatusNotice = { title: "Энэ зар хаагдсан", text: "Энэ зар өргөдөл хүлээн авахаа больсон. Төстэй зарыг доороос үзнэ үү." };

function statusNotice(job: ViewedJob): StatusNotice | null {
  const availability = jobAvailability(job);
  if (availability === "open") return null;
  if (availability === "rejected") return rejectedNotice(job);
  if (availability === "closed" && job.closeReason !== "hired") return CLOSED_OTHER;
  return STATUS_NOTICE[availability];
}

function Section({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <section className={styles.dsec} aria-labelledby={`job-sec-${index}`}>
      <h2 className="section-title" id={`job-sec-${index}`}>
        <span className={styles.dnum} aria-hidden="true">
          {index}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function KeyValues({ rows, className }: { rows: [string, ReactNode | null | undefined][]; className?: string }) {
  const visible = rows.filter((row): row is [string, ReactNode] => row[1] != null && row[1] !== "");
  if (visible.length === 0) return null;
  return (
    <dl className={cx(styles.kv, className)}>
      {visible.map(([label, value]) => (
        <Fragment key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

function joinLabels(items: readonly { label: string }[]): string | null {
  return items.length ? items.map((item) => item.label).join(", ") : null;
}

/**
 * Зарын үндсэн карт: толгой, цалин, 8 баримт, үйлдэл, 5 дугаартай хэсэг.
 */
function JobArticle({ job, now }: { job: JobDetail; now: number }) {
  const open = job.status === "open";
  const posted = job.postedAt ? formatRelativeDate(job.postedAt, now) : null;
  const deadline = job.expiresAt ? `${formatDate(job.expiresAt)} хүртэл` : null;
  return (
    <article className={cx("hr-card", styles.article)} aria-labelledby="job-title">
      <div className={styles.pad}>
        <div className={styles.head}>
          <CompanyLogo name={job.company.name} src={job.company.logoUrl ?? undefined} size={64} decorative />
          <div className={styles.grow}>
            <div className={styles.row}>
              <h1 className={cx("page-title-sm", styles.title)} id="job-title">
                {job.title}
              </h1>
              {job.urgent && (
                <Tag tone="urgent" size="sm">
                  Яаралтай
                </Tag>
              )}
              {job.isNew && (
                <Tag tone="new" size="sm">
                  Шинэ
                </Tag>
              )}
            </div>
            <div className={cx(styles.row, styles.mt4)}>
              <Link href={companyPath(job.company)} className={cx("body-strong", styles.companyLink)}>
                {job.company.name}
              </Link>
              {job.company.supporterSince != null && <SupporterTag since={job.company.supporterSince} />}
              {(posted || deadline) && (
                <span className={cx("small", styles.muted)}>
                  {[posted && `Нийтэлсэн: ${posted}`, deadline].filter(Boolean).join(" · ")}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className={cx(styles.row, styles.mt16)}>
          <SalaryRange salary={job.salary} size="lg" />
        </div>
        <dl className={styles.facts}>
          {(
            [
              ["Байршил", job.location.label],
              ["Ажлын цаг", job.schedule.label],
              ["7 хоногт", job.workDays.label],
              ["Ажиллах хэлбэр", job.workMode.label],
              ["Түвшин", job.level.label],
              ["Авах хүний тоо", String(job.headcount)],
              ["Туршлага", job.experience?.label ?? "Туршлага шаардахгүй"],
              ["Ажилд орох", job.startTiming.label],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className={cx(styles.row, styles.mt16)}>
          {open ? (
            <span className={styles.hideMobile}>
              <ApplyButton/>
            </span>
          ) : (
            <Button variant="sec" size="lg" disabled>
              Өргөдөл хүлээн авахгүй
            </Button>
          )}
          <Save id={job.id} view="detail"/>
          <ShareButton/>
        </div>
      </div>
      <Section index={1} title="Ажлын байрны мэдээлэл">
        <KeyValues
          rows={[
            ["Борлуулалтын суваг", job.salesChannel?.label],
            ["Бүтээгдэхүүн", joinLabels(job.products)],
            ["Үйлчлэх бүс", job.serviceArea],
            ["Ажлын хуваарь", job.workHours],
          ]}
        />
      </Section>
      <Section index={2} title="Гүйцэтгэх үүрэг">
        <ul className={styles.bul}>
          {job.duties.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
      <Section index={3} title="Тавигдах шаардлага">
        <ul className={styles.bul}>
          {job.requirements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
      <Section index={4} title="Цалин, урамшуулал">
        <KeyValues
          rows={[
            ["Үндсэн цалин", formatSalaryText(job.salary)],
            ["Урамшуулал", job.bonus],
            ["Нэмэлт", joinLabels(job.allowances)],
          ]}
        />
      </Section>
      <Section index={5} title="Нэмэлт хангамж">
        {job.benefits.length > 0 ? (
          <div className={styles.chiprow}>
            {job.benefits.map((item) => (
              <Tag key={item.id}>{item.label}</Tag>
            ))}
          </div>
        ) : (
          <p className={cx("small", styles.ink3, styles.mt12)}>Нэмэлт хангамж заагаагүй.</p>
        )}
      </Section>
    </article>
  );
}

function CompanyAsideCard({ job }: { job: JobDetail }) {
  const company = job.company;
  const href = companyPath(company);
  return (
    <section className={cx("hr-card", styles.pad)} aria-label="Ажил олгогч">
      <div className={styles.coRow}>
        <CompanyLogo name={company.name} src={company.logoUrl ?? undefined} size={40} decorative />
        <div>
          <Link className={cx("body-strong", styles.companyLink)} href={href}>
            {company.name}
          </Link>
          {company.industry && <div className={cx("caption", styles.muted)}>{company.industry.label}</div>}
        </div>
      </div>
      <KeyValues
        className={styles.kvCompact}
        rows={[
          ["Нээлттэй зар", String(company.openJobsCount)],
          ["Дэмжигч", company.supporterSince != null ? `${company.supporterSince} оноос` : null],
        ]}
      />
      <div className={cx(styles.row, styles.mt16)}>
        <Follow id={company.id} withIcon/>
        <ButtonLink href={href} variant="ghost" size="sm">
          Бүх зар
        </ButtonLink>
      </div>
    </section>
  );
}

function SimilarJobs({ jobs, professionHref }: { jobs: Job[]; professionHref: string }) {
  if (jobs.length === 0) return null;
  return (
    <section className={cx("hr-card", styles.clip)} aria-labelledby="similar-title">
      <div className={styles.cardHead}>
        <h2 className="card-title" id="similar-title">
          Төстэй зар
        </h2>
        <Link className="hr-link small" href={professionHref}>
          Бүгд
        </Link>
      </div>
      {jobs.map((item) => (
        <Link key={item.id} href={jobPath(item)} className={styles.similar}>
          <span className={cx("body-strong", styles.similarTitle)}>{item.title}</span>
          <span className={cx("small", styles.ink3)}>{item.company.name}</span>
          <SalaryRange salary={item.salary} />
        </Link>
      ))}
    </section>
  );
}

function StickyApply({ id }: { id: string }) {
  return (
    <div className="hr-sticky-apply hr-x-sticky-apply--fixed">
      <Save id={id} view="sticky"/>
      <ApplyButton sticky/>
    </div>
  );
}

/** Нийтийн зар, эсвэл эзэнд нь харуулах хянагдаж буй, буцаагдсан зар (`GET /employer/jobs/{id}`). */
type ViewedJob = JobDetail & Partial<Pick<EmployerJobDetail, "rejectReason" | "resubmittable">>;

export interface JobDetailViewProps {
  job: ViewedJob;
  similar: Job[];
  /** Кэш хийсэн мөч (харьцангуй огноо: «Өнөөдөр»). */
  now: number;
}

/** Зарын дэлгэрэнгүй хуудас бүхэлдээ (Pub-Job, Pub-Job-Closed, State-Job-Pending, түр зогссон). */
export function JobDetailView({ job, similar, now }: JobDetailViewProps) {
  const notice = statusNotice(job);
  const professionHref = `/?prof=${encodeURIComponent(job.profession.id)}`;
  return (
    <div className={styles.page}>
      <Breadcrumbs
        items={[
          { label: "Ажлын зар", href: "/" },
          { label: job.profession.label, href: professionHref },
          { label: job.title },
        ]}
      />
      {notice && (
        <div className={styles.statusNotice}>
          <Notice tone={notice.tone ?? "info"} icon={notice.icon} title={notice.title} iconSize={20}>
            {notice.text}
          </Notice>
        </div>
      )}
      <div className={styles.detail}>
        <JobArticle job={job} now={now} />
        <aside className={styles.aside} aria-label="Нэмэлт мэдээлэл">
          <CompanyAsideCard job={job} />
          <Notice title="Залилангаас сэрэмжлээрэй" iconSize={20}>
            Танихгүй холбоосоор орж, программ татахгүй байгаарай. «ХҮСЭЛ HR» таны банкны мэдээлэл, кодыг хэзээ ч асуухгүй.
          </Notice>
          <span className={styles.selfStart}>
            <ReportButton/>
          </span>
          <SimilarJobs jobs={similar} professionHref={professionHref} />
        </aside>
      </div>
      {job.status === "open" && <StickyApply id={job.id}/>}
    </div>
  );
}
