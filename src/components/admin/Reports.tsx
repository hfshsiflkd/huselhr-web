"use client";
import { Flag, Phone } from "lucide-react";
import { useRef, useState } from "react";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Notice } from "@/components/ui/Notice";
import { Radio, RadioGroup } from "@/components/ui/Radio";
import { Tag } from "@/components/ui/Tag";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { queueHref, REPORT_REASONS } from "@/lib/admin/queue";
import { useAdminReport, useResolveAdminReport } from "@/lib/api/queries/admin";
import type { AdminReportCase, ReportDecision } from "@/lib/api/schema";
import { formatElapsed, formatRelativeDate, formatRelativeDateTime } from "@/lib/format/date";
import { decidedText, REASON_MAX, telHref, useDecision, useFocusOnOpen, WaitOrDecided } from "./parts";
import { QueuePanel, type DetailProps, type RowProps } from "./QueuePanel";
import s from "@/components/dashboard/Panel.module.css";
import a from "./admin.module.css";

const TABS = [
  { value: "new", label: "Шинэ" },
  { value: "resolved", label: "Шийдсэн" },
] as const;

/** Шийдвэр: сонголт, санал болгох хариу (artboard-ын жишээний хэлбэрээр), баталгаажуулах цонхны тайлбар. */
const DECISIONS: Record<ReportDecision, { label: string; reply: string; effect: string }> = {
  close_job_suspend_org: {
    label: "Зарыг хааж, байгууллагыг түр хаах",
    reply: "Таны мэдээллийн дагуу зарыг хаалаа. Анхааралтай байсанд баярлалаа.",
    effect: "Зар нийтийн жагсаалтаас хасагдаж, байгууллагын эрх түдгэлзэнэ.",
  },
  warn_employer: {
    label: "Ажил олгогчид сануулга өгөх",
    reply: "Таны мэдээллийн дагуу ажил олгогчид сануулга өглөө. Анхааралтай байсанд баярлалаа.",
    effect: "Ажил олгогчид сануулга мессежээр очно. Зар хэвээр үлдэнэ.",
  },
  dismiss: {
    label: "Үндэслэлгүй — хэвээр үлдээх",
    reply: "Таны мэдээллийг шалгалаа. Зөрчил илрээгүй тул зар хэвээр үлдлээ. Баярлалаа.",
    effect: "Зар, байгууллага хэвээр үлдэнэ.",
  },
};
const CHOICES = Object.keys(DECISIONS) as ReportDecision[];
const REPORTERS = { seeker: "Ажил горилогч", employer: "Ажил олгогч", guest: "Зочин" } as const;

/** Admin-Reports: сэжигтэй зарын мэдээлэл. */
export function AdminReports() {
  return (
    <QueuePanel
      type="report"
      title="Сэжигтэй зарын мэдээлэл"
      text="Төлбөр шаардсан мэдээллийг 2 цагийн дотор шалгана."
      tabs={TABS}
      icon={Flag}
      empty="Шинэ мэдээлэл алга"
      head={(open) => ["Зар", "Шалтгаан", "Мэдээлэл", open ? "Хүлээсэн" : "Шийдсэн", ""]}
      Row={ReportRow}
      autoSelect
      Detail={ReportDetail}
    />
  );
}

function ReportRow({ item, open, now, link }: RowProps) {
  return (
    <>
      <th scope="row">
        <div className="body-strong">{item.title}</div>
        <div className={"caption " + s.muted}>{item.orgName}</div>
      </th>
      <td>{item.report && <Tag tone={item.report.reason === "payment_demand" ? "bad" : "default"}>{REPORT_REASONS[item.report.reason].short}</Tag>}</td>
      <td>
        {item.count} мэдээлэл
        {item.report && (
          <div className={"caption " + s.muted}>
            {(item.count ?? 0) > 1 ? `Сүүлд: ${formatElapsed(item.report.lastReportedAt, now)} өмнө` : formatRelativeDate(item.report.lastReportedAt, now)}
          </div>
        )}
      </td>
      <td>
        <WaitOrDecided item={item} open={open} now={now} />
      </td>
      <td>
        <ButtonLink {...link} size="sm" variant="sec" aria-label={`${open ? "Шалгах" : "Харах"}: ${item.title}`}>
          {open ? "Шалгах" : "Харах"}
        </ButtonLink>
      </td>
    </>
  );
}

function ReportDetail({ id, ...rest }: DetailProps) {
  const query = useAdminReport(id);
  if (!query.data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Мэдээллийн дэлгэрэнгүй" />;
  return <ReportCard report={query.data} now={query.dataUpdatedAt} {...rest} />;
}

function ReportCard({ report, now, openedRef, onDecided }: { report: AdminReportCase; now: number } & Omit<DetailProps, "id">) {
  const { job } = report;
  const heading = useRef<HTMLHeadingElement>(null);
  useFocusOnOpen(heading, openedRef);
  return (
    <section className={"hr-card " + s.pad} aria-labelledby="report-title">
      <h2 id="report-title" ref={heading} tabIndex={-1} className={"section-title " + s.focusTarget}>
        «{job.title}» · {report.reportCount} мэдээлэл
      </h2>
      <ul className={a.reports + " " + s.mt16}>
        {report.reports.map((item) => (
          <li key={item.id} className="hr-card">
            <div className={s.between}>
              <h3 className="body-strong">{REPORT_REASONS[item.reason].label}</h3>
              <span className={"caption " + s.muted}>
                {formatRelativeDateTime(item.createdAt, now)} · {REPORTERS[item.reporterRole]}
              </span>
            </div>
            <p className={["body", s.mt8, item.details ? s.ink : s.muted].join(" ")}>{item.details ?? "Тайлбар бичээгүй."}</p>
          </li>
        ))}
      </ul>
      {report.status === "new" ? (
        <Resolve key={report.id} report={report} heading={heading} onDecided={onDecided} />
      ) : (
        <>
          <div className={a.notices}>
            <Notice tone="ok" title={[report.decision && DECISIONS[report.decision].label, report.decided && decidedText(report.decided)].filter(Boolean).join(" · ")}>
              {report.replyToReporters ? `Мэдээлсэн хүмүүст очсон хариу: ${report.replyToReporters}` : "Мэдээлсэн хүмүүст хариу бичээгүй."}
            </Notice>
          </div>
          <Links report={report} />
        </>
      )}
    </section>
  );
}

function Links({ report, children }: { report: AdminReportCase; children?: React.ReactNode }) {
  const { job } = report;
  return (
    <div className={a.buttons}>
      {children}
      <ButtonLink variant="sec" icon={Phone} href={telHref(job.orgPhone)}>
        Ажил олгогч руу залгах
      </ButtonLink>
      <ButtonLink variant="ghost" href={queueHref({ type: "job_review", status: job.status, targetId: job.id })}>
        Зарыг харах
      </ButtonLink>
    </div>
  );
}

function Resolve({ report, heading, onDecided }: { report: AdminReportCase; heading: React.RefObject<HTMLHeadingElement | null>; onDecided: () => void }) {
  const [choice, setChoice] = useState<ReportDecision | null>(null);
  const [missing, setMissing] = useState(false);
  /** `null`: ажилтан засаагүй, шийдвэрт тохирох хариуг санал болгоно. */
  const [edited, setEdited] = useState<string | null>(null);
  const first = useRef<HTMLInputElement>(null);
  const resolve = useResolveAdminReport(report.id);
  const decision = useDecision<"save">(heading);
  const toast = useToast();
  const reply = edited ?? (choice ? DECISIONS[choice].reply : "");
  return (
    <>
      <div className={a.choices}>
        <RadioGroup legend="Шийдвэр" required error={missing && "Шийдвэрээ сонгоно уу."}>
          {CHOICES.map((value, index) => (
            <Radio
              key={value}
              ref={index ? undefined : first}
              name="decision"
              value={value}
              label={DECISIONS[value].label}
              checked={choice === value}
              onChange={() => {
                setChoice(value);
                setMissing(false);
              }}
            />
          ))}
        </RadioGroup>
      </div>
      <div className={s.mt12}>
        <Textarea
          label="Мэдээлсэн хүмүүст очих хариу"
          rows={2}
          maxLength={reply.length > REASON_MAX * 0.8 ? REASON_MAX : undefined}
          value={reply}
          onChange={(event) => setEdited(event.target.value.slice(0, REASON_MAX))}
        />
      </div>
      <Links report={report}>
        <Button
          onClick={(event) => {
            if (choice) return decision.ask("save", event.currentTarget);
            setMissing(true);
            first.current?.focus();
          }}
        >
          Шийдвэр хадгалах
        </Button>
      </Links>
      {decision.asking && choice && (
        <ConfirmDialog
          {...decision.dialog}
          tone={choice === "close_job_suspend_org" ? "danger" : "pri"}
          title="Шийдвэрийг хадгалах уу?"
          description={`${DECISIONS[choice].label}. ${DECISIONS[choice].effect} Дараа нь өөрчлөх боломжгүй.`}
          confirmLabel="Хадгалах"
          confirmingLabel="Хадгалж байна…"
          onConfirm={async () => {
            const done = await decision.run(() => resolve.mutateAsync({ decision: choice, replyToReporters: reply.trim() || null }));
            if (done) {
              toast.show({ text: "Шийдвэрийг хадгаллаа." });
              onDecided();
            }
            return done;
          }}
        />
      )}
    </>
  );
}
