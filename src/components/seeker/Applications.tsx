"use client";
import Link from "next/link";
import { useState } from "react";
import { Segmented } from "@/components/ui/Segmented";
import { StatusBadge, APPLICATION_STATUSES } from "@/components/ui/StatusBadge";
import { useMyApplications } from "@/lib/api/queries/seeker";
import { formatDateTime, formatRelativeDate } from "@/lib/format/date";
import type { SeekerApplication, SeekerApplicationPage } from "@/lib/api/schema";
import { jobPath } from "@/lib/jobs/view";
import { PanelState } from "./shared";
import { List, Empty, Pager, usePaging } from "@/components/dashboard/List";
import s from "@/components/dashboard/Panel.module.css";

type Filter = keyof SeekerApplicationPage["counts"];
const filters = [
  ["all", "Бүгд"],
  ["active", "Идэвхтэй"],
  ["closed", "Хаагдсан"],
] as const;
export function Applications() {
  const [state, setState] = useState<Filter>("all");
  const { params, setPage } = usePaging();
  const query = useMyApplications({ ...params, state });
  const data = query.data;
  if (!data) return <PanelState loading={query.isPending} retry={() => query.refetch()} />;
  return (
    <List
      title="Илгээсэн өргөдөл"
      description="Ажил олгогч хариу өгөх үүрэггүй. Хэдэн хоног хүлээгээд дараагийн зараа сонгохыг зөвлөж байна."
      actions={
        <Segmented<Filter>
          label="Шүүлтүүр"
          options={filters.map(([value, label]) => ({ value, label: label + " (" + data.counts[value] + ")" }))}
          value={state}
          onValueChange={(v) => {
            setState(v);
            setPage(1);
          }}
        />
      }
    >
      {data.items.length ? (
        data.items.map((item) => <Application key={item.id} item={item} now={query.dataUpdatedAt} />)
      ) : (
        <Empty
          filtered={!!data.counts.all}
          title={data.counts.all ? "Шүүлтүүрт тохирох өргөдөл алга" : "Илгээсэн өргөдөл алга"}
        />
      )}
      <Pager data={data} go={setPage} />
    </List>
  );
}
function Application({ item, now }: { item: SeekerApplication; now: number }) {
  const { status, job, company, interview } = item;
  const current = { new: 0, seen: 1, interview: 2, selected: 3, rejected: 3, withdrawn: 3 }[status];
  const steps = ["Илгээсэн", "Үзсэн", "Ярилцлага", current === 3 ? APPLICATION_STATUSES[status].seeker : "Шийдвэр"];
  return (
    <article className={s.pad + " " + s.entry}>
      <div className={s.between}>
        <div>
          <h2 className="card-title">
            <Link className={s.jobLink} href={jobPath(job)}>
              {job.title}
            </Link>
          </h2>
          <div className={"small " + s.ink}>
            {company.name} · Илгээсэн {formatRelativeDate(item.appliedAt, now)}
          </div>
        </div>
        <StatusBadge status={status} side="seeker" />
      </div>
      {status !== "withdrawn" && (
        <ol className={"caption " + s.steps + " " + s.track}>
          {steps.map((label, i) => (
            <li
              key={label}
              aria-current={current === i ? "step" : undefined}
              data-done={i < current ? "" : undefined}
              data-bad={i === 3 && status === "rejected" ? "" : undefined}
            >
              {i + 1}. {label}
            </li>
          ))}
        </ol>
      )}
      {status === "interview" && interview && (
        <p className={"small " + s.muted + " " + s.mt8}>
          Ярилцлага: {formatDateTime(interview.at)} ·{" "}
          {interview.format === "online" ? "Онлайн" : (interview.address ?? "Биечлэн")}
        </p>
      )}
      {status === "rejected" && (
        <p className={"small " + s.muted + " " + s.mt8}>
          Ажил олгогч өөр горилогч сонгосон.{" "}
          <Link className="hr-link" href="/me/matches">
            Төстэй зарыг доороос үзнэ үү.
          </Link>
        </p>
      )}
    </article>
  );
}
