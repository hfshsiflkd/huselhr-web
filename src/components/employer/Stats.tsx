"use client";
import { ChartColumn } from "lucide-react";
import { useState, type ReactNode } from "react";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { useEmployerStats } from "@/lib/api/queries/employer";
import type { EmployerStats as StatsData } from "@/lib/api/schema";
import { formatShare, remainingDays } from "@/lib/employer/stats";
import { formatNumber } from "@/lib/format/number";
import s from "@/components/dashboard/Panel.module.css";
import t from "@/components/dashboard/Table.module.css";
import c from "./stats.module.css";

/** Emp-Stats. Карт, хүснэгт бүх зараар; график сонгосон зараар. */
export function EmployerStats() {
  const query = useEmployerStats();
  if (!query.data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Статистик" />;
  const { totals, periodDays, byJob } = query.data;
  const period = `Сүүлийн ${periodDays} хоногт`;
  return (
    <>
      <h1 className="hr-sr">Статистик</h1>
      <div className={s.four}>
        <Stat label="Нийт үзэлт" value={formatNumber(totals.views)} caption={period} />
        <Stat label="Өргөдөл" value={formatNumber(totals.applications)} caption={period} />
        <Stat label="Өргөдлийн хувь" value={formatShare(totals.applications, totals.views)} caption="Үзэлтэд харьцуулахад" />
        <Stat label="Дундаж хариу" value={totals.avgResponseDays === null ? "—" : `${totals.avgResponseDays} өдөр`} caption="Өргөдөлд хариулсан" />
      </div>
      <DailyViews jobs={byJob} periodDays={periodDays} />
      <section className={"hr-card " + s.clip}>
        <div className={[s.pad, s.line].join(" ")}>
          <h2 className="section-title" id="by-job">
            Зар тус бүрээр
          </h2>
        </div>
        {byJob.length === 0 ? (
          <EmptyState headingLevel={3} icon={ChartColumn} title="Нийтлэгдсэн зар алга" text="Зар нийтлэгдмэгц үзэлт, өргөдөл энд харагдана." />
        ) : (
          <div className={t.box}>
            <table className={t.table + " " + t.cards} aria-labelledby="by-job">
              <thead>
                <tr>
                  {["Зар", "Үзэлт", "Өргөдөл", "Хувь", "Үлдсэн"].map((label) => (
                    <th key={label} scope="col">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {byJob.map((job) => (
                  <tr key={job.jobId}>
                    <th scope="row">
                      <span className="body-strong">{job.title}</span>
                    </th>
                    <td data-label="Үзэлт">{formatNumber(job.views)}</td>
                    <td data-label="Өргөдөл">{formatNumber(job.applications)}</td>
                    <td data-label="Хувь">{formatShare(job.applications, job.views)}</td>
                    <td data-label="Үлдсэн" className={"small " + s.muted}>
                      {remainingDays(job.expiresAt, query.dataUpdatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function Stat({ label, value, caption }: { label: string; value: ReactNode; caption: string }) {
  return (
    <div className={"hr-card " + s.stat}>
      <div className={"small " + s.muted}>{label}</div>
      <span className="stat">{value}</span>
      <div className={"caption " + s.muted}>{caption}</div>
    </div>
  );
}

function DailyViews({ jobs, periodDays }: { jobs: StatsData["byJob"]; periodDays: number }) {
  const [jobId, setJobId] = useState("");
  const query = useEmployerStats(jobId ? { jobId } : {});
  const days = query.data?.dailyViews ?? [];
  const today = days.at(-1)?.views ?? 0;
  return (
    <section className={"hr-card " + s.pad} aria-labelledby="daily-views">
      <div className={c.head}>
        <div>
          <h2 className="section-title" id="daily-views">
            Сүүлийн {periodDays} хоногийн үзэлт
          </h2>
          <p role="status" className={"small " + s.muted + " " + s.mt4}>
            {jobs.find((job) => job.jobId === jobId)?.title ?? "Бүх зар"} · Өнөөдөр {formatNumber(today)} үзэлт
          </p>
        </div>
        <Select label="Зар" value={jobId} onChange={(event) => setJobId(event.target.value)}>
          <option value="">Бүх зар</option>
          {jobs.map((job) => (
            <option key={job.jobId} value={job.jobId}>
              {job.title}
            </option>
          ))}
        </Select>
      </div>
      {query.isError ? (
        <Notice role="alert" tone="bad">
          Мэдээлэл ачаалж чадсангүй. Дахин оролдоно уу.
        </Notice>
      ) : (
        <Chart days={days} />
      )}
    </section>
  );
}

/** 160px өндөр баганан график: шинэ сан нэмэхгүйгээр SVG + токен. Дэлгэц уншигчид ижил өгөгдөл хүснэгтээр. */
function Chart({ days }: { days: StatsData["dailyViews"] }) {
  const views = days.map((day) => day.views);
  const max = Math.max(...views, 1);
  const label = (index: number) => (index === days.length - 1 ? "Өнөөдөр" : days[index].date.slice(5).replace("-", "."));
  if (days.length === 0) return null;
  return (
    <>
      <svg
        className={c.chart}
        role="img"
        aria-label={`Өдрийн үзэлт: хамгийн бага ${Math.min(...views)}, хамгийн их ${Math.max(...views)}, өнөөдөр ${views.at(-1)}`}
      >
        {days.map((day, index) => {
          const slot = 100 / days.length;
          const x = `${index * slot}%`;
          const width = `${slot}%`;
          return (
            <g key={day.date} className={c.day}>
              <title>{`${label(index)}: ${day.views} үзэлт`}</title>
              {/* Дээд 5% нь зай. Доод тал нь svg-ийн ирмэгээр тайрагдаж дугуйрахгүй. */}
              <rect className={c.bar} data-today={index === days.length - 1 || undefined} x={x} y={`${100 - (day.views / max) * 95}%`} width={width} height="110%" />
              <rect className={c.hit} x={x} width={width} height="100%" />
            </g>
          );
        })}
      </svg>
      <div className={["caption", s.muted, c.axis].join(" ")} aria-hidden="true">
        <span>{label(0)}</span>
        <span>{label(Math.floor((days.length - 1) / 2))}</span>
        <span>{label(days.length - 1)}</span>
      </div>
      <div className="hr-sr">
        <table>
          <caption>Өдрийн үзэлт</caption>
          <thead>
            <tr>
              <th scope="col">Огноо</th>
              <th scope="col">Үзэлт</th>
            </tr>
          </thead>
          <tbody>
            {days.map((day, index) => (
              <tr key={day.date}>
                <th scope="row">{label(index)}</th>
                <td>{day.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
