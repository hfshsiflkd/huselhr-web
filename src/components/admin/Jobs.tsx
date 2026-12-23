"use client";
import { ArrowLeft, Check, CircleAlert, FileText } from "lucide-react";
import Link from "next/link";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import { Pager } from "@/components/dashboard/List";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { VERIFICATION } from "@/components/employer/Dashboard";
import { Button } from "@/components/ui/Button";
import { Checkbox, CheckboxGroup } from "@/components/ui/Checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { JobCard, JobList, JobSaveButton } from "@/components/ui/JobCard";
import { Notice } from "@/components/ui/Notice";
import { JOB_STATUSES, jobDisplayStatus } from "@/components/ui/StatusBadge";
import { Tag } from "@/components/ui/Tag";
import { useToast } from "@/components/ui/Toast";
import { queueHref } from "@/lib/admin/queue";
import { useAdminJob, useAdminQueue, useUpdateAdminJob } from "@/lib/api/queries/admin";
import type { AdminJob, AdminQueueItem, EmployerJobDetail } from "@/lib/api/schema";
import { formatElapsed, formatRelativeDateTime } from "@/lib/format/date";
import { formatSalaryText } from "@/lib/format/salary";
import { toJobCardProps } from "@/lib/jobs/view";
import { decidedText, ReasonDialog, useDecision, useFocusOnOpen } from "./parts";
import s from "@/components/dashboard/Panel.module.css";
import a from "./admin.module.css";

const LIST_SIZE = 20;
const parsers = { id: parseAsString, page: parseAsInteger.withDefault(1) };
const CHECKS = [
  ["salaryRealistic", "Албан тушаал, цалин бодитой, зарын төрөлтэй таарч байна"],
  ["noPaymentDemand", "Ажил горилогчоос төлбөр шаардаагүй"],
  ["noDiscrimination", "Нас, хүйс, гадаад төрхөөр ялгаварласан шаардлагагүй"],
  ["noDirectContact", "Утас, мессенжер зэрэг шууд холбоо барих мэдээлэл зарын текстэд байхгүй"],
] as const;

/** Admin-Ads: хянагдаж буй зарын дараалал ба сонгосон зар. */
export function AdminJobs() {
  const [{ id, page }, setFilter] = useQueryStates(parsers);
  const query = useAdminQueue({ type: "job_review", status: "pending", page: Math.max(1, page), pageSize: LIST_SIZE });
  const openedRef = useRef(false);
  const { data } = query;
  if (!data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Зар хянах" />;
  const selected = id ?? data.items[0]?.targetId;
  return (
    <div className={a.split}>
      <section className="hr-card" aria-labelledby="queue-title" aria-busy={query.isPlaceholderData}>
        <div className={a.listHead}>
          <h1 id="queue-title" className="section-title">Зар хянах</h1>
          <p className={"caption " + s.muted}>{data.total} зар · Зорилт: 4 цаг</p>
        </div>
        <Queue items={data.items} selected={selected} now={query.dataUpdatedAt} openedRef={openedRef} />
        <Pager data={data} go={(next) => void setFilter({ page: next, id: null })} />
      </section>
      {selected ? (
        <JobDetail key={selected} id={selected} openedRef={openedRef} onDecided={() => void setFilter({ id: selected })} />
      ) : (
        <section className="hr-card">
          <EmptyState headingLevel={2} icon={FileText} title="Хянах зар алга" text="Ажил олгогч зар илгээхэд энд харагдана." />
        </section>
      )}
    </div>
  );
}

function Queue({ items, selected, now, openedRef }: { items: AdminQueueItem[]; selected?: string; now: number; openedRef: RefObject<boolean> }) {
  if (!items.length) return null;
  return (
    <ul className={a.queue}>
      {items.map((item) => (
        <li key={item.id}>
          <Link href={queueHref(item)} scroll={false} aria-current={item.targetId === selected || undefined} onClick={() => (openedRef.current = true)}>
            <span className="body-strong">{item.title}</span>
            <span className={"caption " + s.muted}>
              {item.orgName} · {formatElapsed(item.waitingSince, now)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function JobDetail({ id, ...rest }: { id: string; openedRef: RefObject<boolean>; onDecided: () => void }) {
  const query = useAdminJob(id);
  if (!query.data) return <div>{query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Зарын мэдээлэл" />}</div>;
  return <JobReview review={query.data} now={query.dataUpdatedAt} {...rest} />;
}

const list = (items: { label: string }[]) => items.map((item) => item.label).join(", ");

/** Artboard-ын 3 мөр, дараа нь бөглөсөн бусад талбар: хянах ажилтан зарын бүх текстийг харна. */
function details(job: EmployerJobDetail): [string, ReactNode][] {
  const rows: [string, ReactNode][] = [
    ["Шаардлага", job.requirements.join(", ")],
    ["Үүрэг", job.duties.join(", ")],
    ["Цалин", formatSalaryText(job.salary)],
    ["Урамшуулал", job.bonus],
    ["Нэмэгдэл", list(job.allowances)],
    ["Хангамж", list(job.benefits)],
    ["Ажлын цаг", job.workHours],
    ["Үйлчлэх бүс", job.serviceArea],
    ["Орон тоо", job.headcount],
  ];
  return rows.filter(([, value]) => value);
}

function JobReview({ review, now, openedRef, onDecided }: { review: AdminJob; now: number; openedRef: RefObject<boolean>; onDecided: () => void }) {
  const { job, org, flags, decided } = review;
  const heading = useRef<HTMLHeadingElement>(null);
  const checks = useRef<HTMLDivElement>(null);
  useFocusOnOpen(heading, openedRef);
  const update = useUpdateAdminJob(job.id);
  const toast = useToast();
  const decision = useDecision<"publish" | "return" | "reject">(heading);
  const [checklist, setChecklist] = useState(review.checklist);
  const [checkError, setCheckError] = useState("");
  const pending = job.status === "pending";
  const status = JOB_STATUSES[jobDisplayStatus(job)];
  const verification = VERIFICATION[org.verificationStatus];

  async function decide(body: Parameters<typeof update.mutateAsync>[0], text: string, field?: string) {
    const done = await decision.run(() => update.mutateAsync({ checklist, ...body }), field);
    if (done) {
      toast.show({ text });
      onDecided();
    }
    return done;
  }

  return (
    <section className={"hr-card " + s.pad} aria-labelledby="job-title">
      <div className={s.between}>
        <div>
          <p className={"caption " + s.muted}>
            {job.orderCode} · Ирсэн: {formatRelativeDateTime(review.submittedAt, now)}
          </p>
          <h2 id="job-title" ref={heading} tabIndex={-1} className={"section-title " + s.focusTarget}>
            {job.title}
          </h2>
          <p className={"small " + s.ink}>
            {org.name} ·{" "}
            <Tag tone={verification.tone}>{verification.label}</Tag>
          </p>
        </div>
        <Tag tone={status.tone}>{status.label}</Tag>
      </div>
      {(!pending || flags.length > 0) && (
        <div className={a.notices}>
          {!pending && decided && (
            <Notice tone={job.status === "open" ? "ok" : "info"} icon={job.status === "open" ? undefined : CircleAlert} title={`Шийдсэн: ${decidedText(decided)}`}>
              {job.rejectReason ? `Шалтгаан: ${job.rejectReason}` : job.status === "open" ? "Зар нийтэд харагдаж байна." : "Энэ зар хянах дараалалд байхгүй."}
            </Notice>
          )}
          {pending &&
            flags.map((flag) => (
              <Notice key={flag.code} icon={CircleAlert} iconSize={20} title={flag.title}>
                {flag.message}
              </Notice>
            ))}
        </div>
      )}
      <p className={["label", s.muted, s.mt16].join(" ")}>Горилогчид ингэж харагдана</p>
      <div className={s.mt8} inert>
        <JobList>
          <JobCard
            {...toJobCardProps(job, now)}
            {...((pending || job.status === "rejected") && { state: "open", isNew: true, dateLabel: "Өнөөдөр" })}
            save={<JobSaveButton saved={false} />}
            applyAction={<Button variant="sec">Анкет илгээх</Button>}
          />
        </JobList>
      </div>
      <div className={a.half}>
        <div ref={checks} className={a.checks + " " + a.dense}>
          <CheckboxGroup legend={<span className="subhead">Шалгах жагсаалт</span>} error={checkError}>
            {CHECKS.map(([key, label]) => (
              <Checkbox
                key={key}
                label={label}
                checked={checklist[key]}
                disabled={!pending}
                onChange={(event) => {
                  const { checked } = event.target;
                  setChecklist((current) => ({ ...current, [key]: checked }));
                  setCheckError("");
                }}
              />
            ))}
          </CheckboxGroup>
        </div>
        <div>
          <h3 className="subhead">Зарын дэлгэрэнгүй</h3>
          <dl className={["body", s.kv, a.kvNarrow].join(" ")}>
            {details(job).map(([label, value]) => (
              <Row key={label} label={label} value={value} />
            ))}
          </dl>
        </div>
      </div>
      {pending && (
        <div className={a.actions}>
          <Button icon={ArrowLeft} onClick={(event) => decision.ask("return", event.currentTarget)}>
            Засуулахаар буцаах
          </Button>
          <Button
            variant="sec"
            icon={Check}
            onClick={(event) => {
              if (CHECKS.every(([key]) => checklist[key])) return decision.ask("publish", event.currentTarget);
              setCheckError("Нийтлэхийн өмнө шалгах жагсаалтыг бүрэн тэмдэглэнэ үү.");
              checks.current?.querySelector<HTMLInputElement>("input:not(:checked)")?.focus();
            }}
          >
            Нийтлэх
          </Button>
          <Button variant="danger" onClick={(event) => decision.ask("reject", event.currentTarget)}>
            Татгалзах
          </Button>
          <p className={"caption " + s.muted}>Буцаахад ажил олгогчид шалтгаан SMS, имэйлээр очно.</p>
        </div>
      )}
      {decision.asking === "publish" && (
        <ConfirmDialog
          {...decision.dialog}
          tone="pri"
          title="Зарыг нийтлэх үү?"
          description="Зар нийтэд харагдаж, 30 хоног хүчинтэй байна. Ажил олгогчид мэдэгдэл очно."
          confirmLabel="Нийтлэх"
          confirmingLabel="Нийтэлж байна…"
          onConfirm={() => decide({ status: "open" }, "Зарыг нийтэллээ.")}
        />
      )}
      {decision.asking === "return" && (
        <ReasonDialog
          {...decision.dialog}
          tone="pri"
          title="Зарыг засуулахаар буцаах уу?"
          description="Ажил олгогч шалтгааныг «Ажлын зарууд»-аас хараад, засаж дахин илгээнэ."
          label="Буцаах шалтгаан"
          placeholder="Жишээ: насны хязгаарыг хасна уу"
          required="Буцаах шалтгаанаа бичнэ үү."
          confirmLabel="Буцаах"
          confirmingLabel="Буцааж байна…"
          onReason={(rejectReason) => decide({ status: "rejected", rejectReason, resubmittable: true }, "Зарыг засуулахаар буцаалаа.", "rejectReason")}
        />
      )}
      {decision.asking === "reject" && (
        <ReasonDialog
          {...decision.dialog}
          title="Зараас татгалзах уу?"
          description="Ажил олгогч энэ зарыг дахин илгээх боломжгүй болно."
          label="Татгалзах шалтгаан"
          required="Татгалзах шалтгаанаа бичнэ үү."
          confirmLabel="Татгалзах"
          confirmingLabel="Татгалзаж байна…"
          onReason={(rejectReason) => decide({ status: "rejected", rejectReason, resubmittable: false }, "Зараас татгалзлаа.", "rejectReason")}
        />
      )}
    </section>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
}
