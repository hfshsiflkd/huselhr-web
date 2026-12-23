"use client";
import { Building2, FileText, Flag, Inbox, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs";
import { Pager } from "@/components/dashboard/List";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { PAGE_SIZE } from "@/components/ui/Pagination";
import { Tag } from "@/components/ui/Tag";
import { queueCaption, queueHref, queueStatus, queueTitle, SECTIONS } from "@/lib/admin/queue";
import { useAdminQueue, useAdminSummary } from "@/lib/api/queries/admin";
import type { AdminQueueItem, AdminSummary } from "@/lib/api/schema";
import { cx } from "@/lib/cx";
import { formatDate, formatMinutes, formatWeekday } from "@/lib/format/date";
import { formatNumber } from "@/lib/format/number";
import { Wait } from "./parts";
import s from "@/components/dashboard/Panel.module.css";
import t from "@/components/dashboard/Table.module.css";
import a from "./admin.module.css";

const SCOPES = ["all", "mine"] as const;
const parsers = { scope: parseAsStringLiteral(SCOPES).withDefault("all"), page: parseAsInteger.withDefault(1) };

/** Admin-Home: өнөөдрийн ажил, дараалал. */
export function AdminHome() {
  const [{ scope, page }, setFilter] = useQueryStates(parsers);
  const queue = useAdminQueue({ scope, page: Math.max(1, page), pageSize: PAGE_SIZE });
  const summary = useAdminSummary().data?.summary ?? queue.data?.summary;
  if (!queue.data || !summary) return queue.isError ? <PanelError retry={() => queue.refetch()} /> : <PanelLoading title="Өнөөдрийн ажил" />;
  const now = queue.dataUpdatedAt;
  return (
    <>
      <section className={["hr-card", s.pad, s.between].join(" ")}>
        <div>
          <h1 className="page-title-sm">Өнөөдрийн ажил</h1>
          <p className={"body " + s.ink + " " + s.mt4}>
            {formatDate(now)} · {formatWeekday(now)}. Хариу өгөх зорилт: байгууллага 1 ажлын өдөр, зар 4 цаг, мэдээлэл 2 цаг.
          </p>
        </div>
        <Segmented
          label="Хамрах хүрээ"
          value={scope}
          onValueChange={(value) => void setFilter({ scope: value, page: null })}
          options={[
            { value: "mine", label: "Надад оноосон" },
            { value: "all", label: "Бүгд" },
          ]}
        />
      </section>
      <Stats summary={summary} />
      <section className={"hr-card " + s.clip} aria-labelledby="queue-title" aria-busy={queue.isPlaceholderData}>
        <div className={[s.pad, s.line].join(" ")}>
          <h2 id="queue-title" className="section-title">
            Дараалал
          </h2>
          <p className={"small " + s.muted + " " + s.mt4}>Хугацаа дуусах дөхсөнөөр эрэмбэлэв.</p>
        </div>
        {queue.data.items.length ? (
          <Queue items={queue.data.items} now={now} />
        ) : (
          <EmptyState headingLevel={3} icon={Inbox} title="Хийх ажил алга" text={scope === "mine" ? "Танд оноосон ажил алга. «Бүгд»-ээс бусад ажлыг харна уу." : "Шинэ ажил ирэхэд энд харагдана."} />
        )}
        <Pager data={queue.data} go={(next) => void setFilter({ page: next })} />
      </section>
      <Totals stats={summary.stats} />
    </>
  );
}

function Stats({ summary }: { summary: AdminSummary }) {
  const { orgs, jobs, reports, messages } = summary;
  const cards: { type: keyof typeof SECTIONS; label?: string; icon: LucideIcon; value: number; hint: string; alarm?: boolean }[] = [
    {
      type: "org_verification",
      icon: Building2,
      value: orgs.pending,
      hint: orgs.overdue ? `${orgs.overdue} нь 24 цагаас хэтэрсэн` : "Хугацаа хэтрээгүй",
      alarm: orgs.overdue > 0,
    },
    { type: "job_review", icon: FileText, value: jobs.pending, hint: jobs.avgWaitMinutes === null ? "Хүлээгдэж буй зар алга" : `Дундаж хүлээлт ${formatMinutes(jobs.avgWaitMinutes)}` },
    { type: "report", icon: Flag, value: reports.new, hint: reports.new ? "Шинэ" : "Шинэ мэдээлэл алга", alarm: reports.new > 0 },
    {
      type: "message",
      label: "Хариулаагүй мессеж",
      icon: MessageCircle,
      value: messages.unanswered,
      hint: messages.oldestWaitMinutes === null ? "Бүгдэд хариулсан" : `Хамгийн удаан: ${formatMinutes(messages.oldestWaitMinutes)}`,
    },
  ];
  return (
    <div className={a.stats}>
      {cards.map(({ type, label, icon, value, hint, alarm }) => (
        <Link key={type} href={SECTIONS[type].path} className={cx("hr-card", a.stat, alarm && a.alarm)}>
          <span className={a.statHead}>
            <span className="small">{label ?? SECTIONS[type].label}</span>
            <Icon icon={icon} size={20} />
          </span>
          <span className="stat">{formatNumber(value)}</span>
          <span className={"caption " + (alarm ? a.statBad : s.muted)}>{hint}</span>
        </Link>
      ))}
    </div>
  );
}

function Queue({ items, now }: { items: AdminQueueItem[]; now: number }) {
  return (
    <div className={t.box}>
      <table className={t.table + " " + a.queueTable}>
        <caption className="hr-sr">Дараалал</caption>
        <thead>
          <tr>
            <th scope="col">Ажил</th>
            <th scope="col">Байгууллага</th>
            <th scope="col">Төлөв</th>
            <th scope="col">Хүлээсэн</th>
            <th scope="col">
              <span className="hr-sr">Үйлдэл</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const status = queueStatus(item);
            const title = queueTitle(item);
            const { action } = SECTIONS[item.type];
            return (
              <tr key={item.id}>
                <th scope="row">
                  <div className="body-strong">{title}</div>
                  <div className={"caption " + s.muted}>{queueCaption(item)}</div>
                </th>
                <td>{item.orgName ?? "—"}</td>
                <td>
                  <Tag tone={status.tone}>{status.label}</Tag>
                </td>
                <td>
                  <Wait since={item.waitingSince} overdue={item.overdue} now={now} />
                </td>
                <td>
                  <ButtonLink size="sm" variant="sec" icon={item.type === "org_verification" ? Phone : undefined} href={queueHref(item)} aria-label={`${action}: ${title}`}>
                    {action}
                  </ButtonLink>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Totals({ stats }: { stats: AdminSummary["stats"] }) {
  const items = [
    ["Энэ 7 хоногт нийтэлсэн зар", stats.jobsPublishedThisWeek],
    ["Баталгаажсан байгууллага", stats.verifiedOrgs],
    ["Ирсэн өргөдөл", stats.applicationsReceived],
  ] as const;
  return (
    <dl className={a.totals}>
      {items.map(([label, value]) => (
        <div key={label} className={"hr-card " + a.stat}>
          <dt className={"small " + s.muted}>{label}</dt>
          <dd className="stat">{formatNumber(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
