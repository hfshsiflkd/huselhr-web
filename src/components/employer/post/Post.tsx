"use client";
import { FileX, Info } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { ApiError } from "@/lib/api/errors";
import { useEmployerJob } from "@/lib/api/queries/employer";
import { useTaxonomies } from "@/lib/api/queries/public";
import type { EmployerJobDetail, EmployerJobDraft } from "@/lib/api/schema";
import { fromEmployerJob } from "@/lib/forms/job";
import { JobForm, type SubmittedJob } from "./JobForm";
import { PostDone } from "./PostDone";
import s from "@/components/dashboard/Panel.module.css";

/** `/employer/post`. `?from=ID`: өөрийн зараа хуулбарлаж эхэлнэ. */
export function EmployerPost() {
  const from = useSearchParams().get("from");
  return <Order key={from ?? ""} source={from} />;
}

/** `/employer/jobs/[id]/edit`: ноорог, буцаагдсан, нийтлэгдсэн зар. */
export function EmployerJobEdit({ id }: { id: string }) {
  return <Order key={id} source={id} edit />;
}

function Order({ source, edit = false }: { source: string | null; edit?: boolean }) {
  const tx = useTaxonomies();
  const job = useEmployerJob(source);
  const [done, setDone] = useState<SubmittedJob | null>(null);
  /** «Өөр зар оруулах»: цэвэр маягт, хуулбарлах эх сурвалжгүй. */
  const [fresh, setFresh] = useState(false);
  const again = () => {
    setFresh(true);
    setDone(null);
  };
  if (done) return <PostDone job={done} again={again} />;

  const loadJob = source !== null && !fresh;
  if (tx.isPending || (loadJob && job.isPending)) return <PanelLoading title={edit ? "Зар засах" : "Зар оруулах"} />;
  if (loadJob && job.error instanceof ApiError && [403, 404].includes(job.error.status)) return <Unavailable title="Зар олдсонгүй" />;
  if (tx.isError || (loadJob && job.isError))
    return (
      <PanelError
        retry={() => {
          void tx.refetch();
          if (loadJob) void job.refetch();
        }}
      />
    );
  if (!loadJob || !job.data) return <JobForm key="new" tx={tx.data} title="Зар оруулах" onSubmitted={setDone} />;

  const initial = fromEmployerJob(job.data);
  if (!edit) return <JobForm key="copy" tx={tx.data} title="Зар оруулах" initial={initial} onSubmitted={setDone} />;
  const draft = job.data.status === "draft";
  const detail = job.data as EmployerJobDetail;
  if (!draft && (detail.status === "closed" || detail.resubmittable === false))
    return <Unavailable title="Энэ зарыг засах боломжгүй" copyId={detail.id} />;
  return (
    <JobForm
      tx={tx.data}
      title={draft ? "Зар оруулах" : "Зар засах"}
      initial={initial}
      jobId={job.data.id}
      canDraft={draft}
      notice={draft ? undefined : <EditNotice job={job.data as EmployerJobDetail} />}
      onSubmitted={setDone}
    />
  );
}

function EditNotice({ job }: { job: Exclude<EmployerJobDetail, EmployerJobDraft> }) {
  if (job.status === "rejected")
    return (
      <Notice tone="bad" iconSize={20} title="Зар буцаагдсан">
        {job.rejectReason && <>Шалтгаан: {job.rejectReason}. </>}Засаад дахин илгээнэ үү.
      </Notice>
    );
  if (job.status === "open")
    return (
      <Notice icon={Info} iconSize={20} title="Зар дахин хянагдана">
        Засвар илгээсний дараа зуучлалын ажилтан шалгаж дуустал зар нийтэд харагдахгүй.
      </Notice>
    );
  return null;
}

function Unavailable({ title, copyId }: { title: string; copyId?: string }) {
  return (
    <section className={"hr-card " + s.pad}>
      <EmptyState
        headingLevel={1}
        icon={FileX}
        title={title}
        text={copyId ? "Хуулбарлаад шинэ зар болгон илгээж болно." : "Зар устсан эсвэл танай байгууллагынх биш байна."}
      >
        {copyId && <ButtonLink href={`/employer/post?from=${copyId}`}>Хуулбарлах</ButtonLink>}
        <ButtonLink variant={copyId ? "sec" : "pri"} href="/employer/jobs">
          Миний зарууд руу
        </ButtonLink>
      </EmptyState>
    </section>
  );
}
