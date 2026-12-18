import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { BriefcaseBusiness, Share2, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { FollowButton, SupporterTag } from "@/components/ui/CompanyCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { JobCard, JobSaveButton } from "@/components/ui/JobCard";
import { Notice } from "@/components/ui/Notice";
import { cx } from "@/lib/cx";
import type { CompanyDetail, WithTime } from "@/lib/data/public";
import { jobPath, toJobCardProps } from "@/lib/jobs/view";
import styles from "./job.module.css";

function responseLabel(days: CompanyDetail["avgResponseDays"]): string {
  if (!days) return "—";
  return days.min === days.max ? `${days.min} өдөр` : `${days.min}–${days.max} өдөр`;
}

function websiteHref(value: string): string | null {
  // [ВЭБ ХАЯГ] мэтийн орлуулагч, буруу хаягийг холбоос болгохгүй.
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * Байгууллагын хуудас (Pub-Company): толгой (лого 64, «Дагах»), 3 үзүүлэлт, нээлттэй зар, танилцуулга.
 * TODO(4): «Дагах» нэвтрэлт, «Хуваалцах», зар хадгалах.
 */
export function CompanyDetailView({ company }: { company: WithTime<CompanyDetail> }) {
  const meta = [
    company.industry?.label,
    company.location?.label,
    company.employeeCount && `${company.employeeCount.label} ажилтан`,
  ]
    .filter(Boolean)
    .join(" · ");
  const web = company.website ? websiteHref(company.website) : null;
  const about: [string, ReactNode | null][] = [
    ["Чиглэл", company.sector],
    ["Хаяг", company.address],
    [
      "Вэб",
      company.website ? (
        web ? (
          <a className="hr-link" href={web} target="_blank" rel="noopener noreferrer">
            {company.website}
            <span className="hr-sr"> (шинэ цонхонд нээгдэнэ)</span>
          </a>
        ) : (
          company.website
        )
      ) : null,
    ],
  ];
  const aboutRows = about.filter((row): row is [string, ReactNode] => row[1] != null && row[1] !== "");

  return (
    <div className={cx(styles.page, styles.stack)}>
      <Breadcrumbs items={[{ label: "Ажлын зар", href: "/" }, { label: company.name }]} />
      <section className={cx("hr-card", styles.pad)} aria-labelledby="company-title">
        <div className="hr-company-head">
          <CompanyLogo name={company.name} src={company.logoUrl ?? undefined} size={64} />
          <div className={styles.grow}>
            <div className={styles.row}>
              <h1 className="hr-company-head__name" id="company-title">
                {company.name}
              </h1>
              {company.supporterSince != null && <SupporterTag since={company.supporterSince} />}
            </div>
            {meta && <p className={cx("body", styles.ink3, styles.mt4, styles.m0b)}>{meta}</p>}
          </div>
          <div className={styles.headActions}>
            <FollowButton following={company.viewer?.following ?? false} withIcon size="md" />
            <IconButton icon={Share2} label="Хуваалцах" />
          </div>
        </div>
        <dl className={styles.stats}>
          <div>
            <dt className="small">Нээлттэй зар</dt>
            <dd className="stat">{company.openJobsCount}</dd>
          </div>
          <div>
            <dt className="small">Дэмжигч</dt>
            <dd className={cx("stat", styles.cstat)}>
              {company.supporterSince != null ? `${company.supporterSince} оноос` : "—"}
            </dd>
          </div>
          <div>
            <dt className="small">Дундаж хариу</dt>
            <dd className={cx("stat", styles.cstat)}>{responseLabel(company.avgResponseDays)}</dd>
          </div>
        </dl>
      </section>
      <div className={styles.detail}>
        <section className={cx("hr-card", styles.clip)} aria-labelledby="company-jobs-title">
          <div className={styles.listhead}>
            <h2 className="section-title" id="company-jobs-title">
              Нээлттэй ажлын байр
            </h2>
            <span className={cx("small", styles.muted)}>{company.jobs.length} зар</span>
          </div>
          {company.jobs.length > 0 ? (
            <div className="hr-joblist">
              {company.jobs.map((job) => (
                <JobCard
                  key={job.id}
                  {...toJobCardProps(job, company.fetchedAt)}
                  applyHref={jobPath(job)}
                  save={<JobSaveButton saved={job.viewer?.saved ?? false} />}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BriefcaseBusiness}
              title="Одоогоор нээлттэй зар алга" text="Байгууллагыг дагавал шинэ зар гармагц мэдэгдэл авна.">
              <Link className="hr-btn hr-btn--sec" href="/">
                Бүх зар үзэх
              </Link>
            </EmptyState>
          )}
        </section>
        <aside className={styles.aside} aria-label="Байгууллагын мэдээлэл">
          <section className={cx("hr-card", styles.pad)} aria-labelledby="company-about-title">
            <h2 className={cx("card-title", styles.m0)} id="company-about-title">
              Байгууллагын тухай
            </h2>
            {company.description && <p className={styles.about}>{company.description}</p>}
            {aboutRows.length > 0 && (
              <dl className={cx(styles.kv, styles.kvAbout)}>
                {aboutRows.map(([label, value]) => (
                  <Fragment key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </Fragment>
                ))}
              </dl>
            )}
          </section>
          {company.verified && (
            <Notice tone="ok" icon={ShieldCheck} title="Баталгаажсан байгууллага" iconSize={20}>
              Зуучлалын ажилтан энэ байгууллагын бүртгэлийг шалгаж баталгаажуулсан.
            </Notice>
          )}
        </aside>
      </div>
    </div>
  );
}
