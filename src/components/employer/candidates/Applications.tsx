"use client";
import { Download, Inbox, Info } from "lucide-react";
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useRef, useState } from "react";
import { Pager, usePaging } from "@/components/dashboard/List";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { Button } from "@/components/ui/Button";
import { CandidateCard } from "@/components/ui/CandidateCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { Select } from "@/components/ui/Select";
import { APPLICATION_STATUSES } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api/errors";
import { useEmployerApplications, useEmployerJob, useExportApplications, useUpdateEmployerApplication } from "@/lib/api/queries/employer";
import type { EmployerApplication } from "@/lib/api/schema";
import { applicationMeta, candidateIdentity, STAGES } from "@/lib/employer/candidate";
import { ApplicationDialog } from "./ApplicationDialog";
import s from "@/components/dashboard/Panel.module.css";
import c from "./candidates.module.css";

/** URL: зарын id ба шат. Горилогчийн id, нэр URL-д орохгүй. */
const parsers = { job: parseAsString, stage: parseAsStringLiteral(STAGES) };

/** Emp-Apps. `/employer/applications?job=ID`: «Ажлын зарууд»-аас нэг зарын өргөдөл рүү. */
export function Applications() {
  const [{ job, stage }, setFilter] = useQueryStates(parsers);
  const { params, setPage } = usePaging();
  const query = useEmployerApplications({ ...params, ...(job && { jobId: job }), ...(stage && { status: stage }) });
  const exporting = useExportApplications();
  const update = useUpdateEmployerApplication();
  const toast = useToast();
  /** Нээсэн өргөдөл. Шат солиход шүүлтээс гарч жагсаалтаас алга болсон ч цонх хэвээр. */
  const [opened, setOpened] = useState<EmployerApplication | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { data } = query;
  const listed = data?.jobs.some((item) => item.id === job);
  /** Өргөдөл ирээгүй зар `jobs`-д ордоггүй тул нэрийг нь тусад нь авна. */
  const extraJob = useEmployerJob(job && data && !listed ? job : null);

  function filter(patch: Partial<{ job: string | null; stage: (typeof STAGES)[number] | null }>) {
    void setFilter(patch);
    setPage(1);
  }
  if (!data) {
    if (!query.isError) return <PanelLoading title="Ирсэн өргөдөл" />;
    const unknownJob = query.error instanceof ApiError && query.error.status === 400;
    return <PanelError retry={() => (unknownJob ? filter({ job: null }) : void query.refetch())} />;
  }

  const { counts, items, jobs } = data;
  const total = jobs.reduce((sum, item) => sum + item.count, 0);
  /** Artboard-ын 5 хэсэг. «Татгалзсан» байвал л нэмэгдэнэ (D-013). */
  const stages = STAGES.filter((value) => value !== "rejected" || counts.rejected > 0 || stage === "rejected");
  const current = opened && (items.find((item) => item.id === opened.id) ?? opened);

  function open(application: EmployerApplication, element: HTMLElement) {
    trigger.current = element;
    setOpened(application);
    // Анкет нээсэн = үзсэн. Алдаа гарвал «Шинэ» хэвээр, дараа нээхэд дахин илгээнэ.
    if (application.status === "new") update.mutate({ id: application.id, status: "seen" }, { onSuccess: setOpened });
  }

  return (
    <section className={"hr-card " + s.clip}>
      <div className={[s.pad, s.line].join(" ")}>
        <h1 ref={heading} tabIndex={-1} className={"section-title " + s.focusTarget}>
          Ирсэн өргөдөл
        </h1>
        <p className={"small " + s.muted + " " + s.mt4}>Тохирлын оноогоор эрэмбэлэгдэнэ. Анкет нээж шатыг нь өөрчилнө.</p>
      </div>
      <div className={[s.pad, s.line, c.filters].join(" ")}>
        <div className={c.filterRow}>
          <Select label="Зар" value={job ?? ""} onChange={(event) => filter({ job: event.target.value || null, stage: null })}>
            <option value="">Бүх зар ({total})</option>
            {jobs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} ({item.count})
              </option>
            ))}
            {job && !listed && <option value={job}>{extraJob.data?.title ?? "Сонгосон зар"} (0)</option>}
          </Select>
          <Button
            variant="sec"
            icon={Download}
            loading={exporting.isPending}
            disabled={counts.all === 0}
            onClick={() =>
              exporting.mutate(
                { ...(job && { jobId: job }), ...(stage && { status: stage }) },
                {
                  onError: (error) =>
                    toast.show({ tone: "error", text: error instanceof ApiError ? error.message : "Файл татаж чадсангүй. Дахин оролдоно уу." }),
                },
              )
            }
          >
            CSV татах
          </Button>
        </div>
        <Segmented
          label="Шат"
          value={stage ?? "all"}
          onValueChange={(value) => filter({ stage: value === "all" ? null : value })}
          options={[
            { value: "all", label: `Бүгд (${counts.all})` },
            ...stages.map((value) => ({ value, label: `${APPLICATION_STATUSES[value].employer} (${counts[value]})` })),
          ]}
        />
      </div>
      <div aria-busy={query.isPlaceholderData || undefined} className={query.isPlaceholderData ? c.busy : undefined}>
        {items.map((application) => {
          const { candidate } = application;
          const { title, initials } = candidateIdentity(candidate);
          return (
            <CandidateCard
              key={application.id}
              name={title}
              initials={initials}
              status={application.status}
              meta={applicationMeta(candidate)}
              tags={candidate.highlights}
              score={application.matchScore ?? undefined}
              action={
                <Button
                  size="sm"
                  variant="sec"
                  aria-haspopup="dialog"
                  aria-label={`Анкет үзэх: ${title}, ${application.job.title}`}
                  onClick={(event) => open(application, event.currentTarget)}
                >
                  Анкет үзэх
                </Button>
              }
            />
          );
        })}
        {items.length === 0 && (
          <EmptyState
            headingLevel={2}
            icon={Inbox}
            title={counts.all === 0 ? "Ирсэн өргөдөл алга" : "Энэ шатанд өргөдөл алга"}
            text={counts.all === 0 ? "Горилогч анкетаа илгээхэд энд харагдаж, мэдэгдэл очно." : undefined}
          />
        )}
      </div>
      <Pager data={data} go={setPage} />
      {items.length > 0 && (
        <p className={["small", s.pad, s.muted, c.tip].join(" ")}>
          <Icon icon={Info} size={14} />
          <span>Горилогч руу залгахдаа «ХҮСЭЛ HR-аар таны анкетыг үзсэн» гэж хэлнэ үү.</span>
        </p>
      )}
      {current && (
        <ApplicationDialog
          key={current.id}
          application={current}
          update={update}
          onUpdated={setOpened}
          now={query.dataUpdatedAt}
          onClose={() => setOpened(null)}
          returnFocus={() => (trigger.current?.isConnected ? trigger.current : heading.current)?.focus()}
        />
      )}
    </section>
  );
}
