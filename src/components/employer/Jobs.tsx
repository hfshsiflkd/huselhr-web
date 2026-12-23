"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  Briefcase,
  CalendarPlus,
  CircleX,
  Copy,
  Ellipsis,
  Eye,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { Pager, usePaging } from "@/components/dashboard/List";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Menu } from "@/components/ui/Menu";
import { jobDisplayStatus, StatusBadge } from "@/components/ui/StatusBadge";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api/errors";
import { useDeleteEmployerJobDraft, useEmployerJobs, useUpdateEmployerJobStatus } from "@/lib/api/queries/employer";
import type { EmployerJob, EmployerJobPage } from "@/lib/api/schema";
import { formatDeadline } from "@/lib/format/date";
import { formatNumber } from "@/lib/format/number";
import { jobPath } from "@/lib/jobs/view";
import s from "@/components/dashboard/Panel.module.css";
import t from "@/components/dashboard/Table.module.css";

type Filter = keyof EmployerJobPage["counts"];
/** Emp-Ads-ийн 5 таб. Ноорог, түр зогссон зар байвал л нэмэлт таб гарна (D-012). */
const FILTERS: { value: Filter; label: string; optional?: true }[] = [
  { value: "all", label: "Бүгд" },
  { value: "open", label: "Нийтлэгдсэн" },
  { value: "pending", label: "Хянагдаж байна" },
  { value: "draft", label: "Ноорог", optional: true },
  { value: "paused", label: "Түр зогссон", optional: true },
  { value: "rejected", label: "Буцаагдсан" },
  { value: "closed", label: "Хаагдсан" },
];

export function EmployerJobs() {
  const [filter, setFilter] = useState<Filter>("all");
  const { params, setPage } = usePaging();
  const query = useEmployerJobs({ ...params, ...(filter !== "all" && { status: filter }) });
  /** Таб солиход тоо, гарчиг алга болохгүй. */
  const overview = useEmployerJobs();
  const counts = query.data?.counts ?? overview.data?.counts;
  if (!counts) {
    if (query.isError) return <PanelError retry={() => query.refetch()} />;
    return <PanelLoading title="Ажлын зарууд" />;
  }
  return (
    <section className={"hr-card " + s.clip}>
      <div className={[s.pad, s.between, s.line].join(" ")}>
        <div>
          <h1 className="section-title">Ажлын зарууд</h1>
          <p className={"small " + s.muted + " " + s.mt4}>Зар нийтлэгдсэн өдрөөс 30 хоног хүчинтэй.</p>
        </div>
        <ButtonLink size="sm" icon={Plus} href="/employer/post">
          Зар оруулах
        </ButtonLink>
      </div>
      <Tabs.Root
        value={filter}
        onValueChange={(value) => {
          setFilter(value as Filter);
          setPage(1);
        }}
      >
        <div className={s.tabs}>
          <Tabs.List label="Зарын төлөв">
            {FILTERS.filter((item) => !item.optional || counts[item.value] > 0 || filter === item.value).map((item) => (
              <Tabs.Tab key={item.value} value={item.value} count={counts[item.value]}>
                {item.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </div>
        <Tabs.Panel value={filter}>
          {query.isError ? (
            <PanelError retry={() => query.refetch()} />
          ) : !query.data ? (
            <PanelLoading title="Зарын жагсаалт" />
          ) : query.data.items.length === 0 ? (
            counts.all === 0 ? (
              <EmptyState
                headingLevel={2}
                icon={Briefcase}
                title="Зар алга"
                text="Зараа бөглөж илгээвэл зуучлалын ажилтан шалгаад нийтэлнэ."
              >
                <ButtonLink href="/employer/post">Зар оруулах</ButtonLink>
              </EmptyState>
            ) : (
              <EmptyState headingLevel={2} icon={Briefcase} title="Энэ төлөвтэй зар алга" />
            )
          ) : (
            <JobTable jobs={query.data.items} now={query.dataUpdatedAt} />
          )}
          {query.data && <Pager data={query.data} go={setPage} />}
        </Tabs.Panel>
      </Tabs.Root>
    </section>
  );
}

function JobTable({ jobs, now }: { jobs: EmployerJob[]; now: number }) {
  return (
    <div className={t.box}>
      <table className={t.table + " " + t.cards}>
        <caption className="hr-sr">Ажлын зарууд</caption>
        <thead>
          <tr>
            <th scope="col" className={t.lead}>
              Зар
            </th>
            <th scope="col">Төлөв</th>
            <th scope="col">Өргөдөл</th>
            <th scope="col">Хугацаа</th>
            <th scope="col">
              <span className="hr-sr">Үйлдэл</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <JobRow key={job.id} job={job} now={now} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

const editPath = (job: EmployerJob) => `/employer/jobs/${job.id}/edit`;
const applicationsPath = (job: EmployerJob) => `/employer/applications?job=${job.id}`;

function JobRow({ job, now }: { job: EmployerJob; now: number }) {
  const draft = job.status === "draft";
  const place = [job.location?.label, !draft && `${formatNumber(job.viewCount)} үзэлт`].filter(Boolean).join(" · ");
  return (
    <tr>
      <th scope="row">
        <Link className={"body-strong " + t.title} href={job.slug ? jobPath({ id: job.id, slug: job.slug }) : editPath(job)}>
          {job.title}
        </Link>
        {place && <div className={"caption " + s.muted}>{place}</div>}
      </th>
      <td>
        <StatusBadge kind="job" status={job.status} />
      </td>
      <td>
        {job.applicationCount > 0 ? (
          <Link className="hr-link" href={applicationsPath(job)}>
            {job.applicationCount} өргөдөл
          </Link>
        ) : (
          <>
            <span aria-hidden="true">—</span>
            <span className="hr-sr">Өргөдөл алга</span>
          </>
        )}
      </td>
      <td className={"small " + s.muted}>
        <Deadline job={job} now={now} />
      </td>
      <td className={t.end}>
        <span className={t.tools}>
          {draft ? (
            <ButtonLink size="sm" variant="sec" href={editPath(job)}>
              Үргэлжлүүлэх
            </ButtonLink>
          ) : (
            <ButtonLink size="sm" variant="sec" href={applicationsPath(job)} aria-label={`Өргөдөл: ${job.title}`}>
              Өргөдөл
            </ButtonLink>
          )}
          <JobMenu job={job} />
        </span>
      </td>
    </tr>
  );
}

function Deadline({ job, now }: { job: EmployerJob; now: number }) {
  if (job.status === "rejected")
    return (
      <>
        {job.rejectReason && <>Шалтгаан: {job.rejectReason}</>}
        {job.resubmittable && (
          <>
            {job.rejectReason && " · "}
            <Link href={editPath(job)}>Засаад дахин илгээх</Link>
          </>
        )}
      </>
    );
  if (jobDisplayStatus(job) === "expired") return "Хугацаа дууссан";
  if (job.status === "closed") return job.closeReason === "hired" ? "Ажилтнаа авсан" : "Хаасан";
  return job.expiresAt ? formatDeadline(job.expiresAt, now) : "Нийтлэгдээгүй";
}

type Confirming = "close" | "delete" | null;

function JobMenu({ job }: { job: EmployerJob }) {
  const update = useUpdateEmployerJobStatus();
  const remove = useDeleteEmployerJobDraft();
  const toast = useToast();
  const trigger = useRef<HTMLButtonElement>(null);
  const [confirming, setConfirming] = useState<Confirming>(null);
  const [error, setError] = useState("");
  const { status } = job;
  const draft = status === "draft";
  const expired = jobDisplayStatus(job) === "expired";
  const live = status === "open" || status === "paused";

  const run = async (work: () => Promise<unknown>, done: string) => {
    setError("");
    try {
      await work();
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Алдаа гарлаа. Дахин оролдоно уу.";
      setError(message);
      return message;
    }
    toast.show({ text: done });
    return null;
  };
  /** Баталгаажуулалтгүй үйлдэл: алдааг Toast-оор. */
  const act = async (action: "extend" | "pause" | "resume", done: string) => {
    const failed = await run(() => update.mutateAsync({ id: job.id, action }), done);
    if (failed) toast.show({ tone: "error", text: failed });
  };
  const ask = (what: Confirming) => {
    setError("");
    setConfirming(what);
  };

  return (
    <>
      <Menu.Root>
        <Menu.Trigger asChild>
          <IconButton ref={trigger} icon={Ellipsis} label={`Зарын үйлдэл: ${job.title}`} />
        </Menu.Trigger>
        <Menu.Content label="Зарын үйлдэл">
          {job.slug ? (
            <Menu.LinkItem icon={Eye} href={jobPath({ id: job.id, slug: job.slug })}>
              Зарыг харах
            </Menu.LinkItem>
          ) : (
            <Menu.Item icon={Eye} disabled>
              Зарыг харах
            </Menu.Item>
          )}
          {status === "closed" || job.resubmittable === false ? (
            <Menu.Item icon={Pencil} disabled>
              Засах
            </Menu.Item>
          ) : (
            <Menu.LinkItem icon={Pencil} href={editPath(job)}>
              Засах
            </Menu.LinkItem>
          )}
          <Menu.LinkItem icon={Copy} href={`/employer/post?from=${job.id}`}>
            Хуулбарлах
          </Menu.LinkItem>
          <Menu.Item
            icon={CalendarPlus}
            disabled={status !== "open" && !expired}
            onSelect={() => act("extend", "Зарыг 30 хоногоор сунгалаа")}
          >
            30 хоног сунгах
          </Menu.Item>
          {status === "paused" ? (
            <Menu.Item icon={Play} onSelect={() => act("resume", "Зар дахин нийтлэгдлээ")}>
              Үргэлжлүүлэх
            </Menu.Item>
          ) : (
            <Menu.Item icon={Pause} disabled={status !== "open"} onSelect={() => act("pause", "Зарыг түр зогсоолоо")}>
              Түр зогсоох
            </Menu.Item>
          )}
          <Menu.Separator />
          {draft ? (
            <Menu.Item icon={Trash2} tone="danger" onSelect={() => ask("delete")}>
              Ноорог устгах
            </Menu.Item>
          ) : (
            <Menu.Item icon={CircleX} tone="danger" disabled={!live} onSelect={() => ask("close")}>
              Хаах (ажилтнаа авсан)
            </Menu.Item>
          )}
        </Menu.Content>
      </Menu.Root>
      <ConfirmDialog
        open={confirming === "close"}
        onOpenChange={(open) => !open && ask(null)}
        returnFocusRef={trigger}
        title="Зарыг хаах уу?"
        description={`«${job.title}» зар хаагдаж, шинэ өргөдөл хүлээн авахгүй. Ирсэн өргөдлүүд хэвээр үлдэнэ.`}
        confirmLabel="Зарыг хаах"
        confirmingLabel="Хааж байна…"
        error={error}
        onConfirm={async () =>
          !(await run(() => update.mutateAsync({ id: job.id, action: "close", closeReason: "hired" }), "Зар хаагдлаа"))
        }
      />
      <ConfirmDialog
        open={confirming === "delete"}
        onOpenChange={(open) => !open && ask(null)}
        returnFocusRef={trigger}
        title="Ноорог устгах уу?"
        description={`«${job.title}» ноорог бүрмөсөн устна. Энэ үйлдлийг буцаах боломжгүй.`}
        confirmLabel="Устгах"
        confirmingLabel="Устгаж байна…"
        error={error}
        onConfirm={async () => !(await run(() => remove.mutateAsync(job.id), "Ноорог устлаа"))}
      />
    </>
  );
}
