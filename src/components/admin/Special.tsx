"use client";
import { Clock, Lock, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { useNote } from "@/components/dashboard/useNote";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { REQUESTERS, STAGES } from "@/lib/admin/queue";
import { useAdminSpecialRequest, useUpdateAdminSpecialRequest } from "@/lib/api/queries/admin";
import type { AdminSpecialRequest, SpecialRequestStage } from "@/lib/api/schema";
import { cx } from "@/lib/cx";
import { formatDate, formatDateTime } from "@/lib/format/date";
import { CallLink, decidedText, Facts, useDecision, useFocusOnOpen } from "./parts";
import { QueuePanel, type DetailProps, type RowProps } from "./QueuePanel";
import s from "@/components/dashboard/Panel.module.css";
import a from "./admin.module.css";

const TABS = [
  { value: "active", label: "Идэвхтэй" },
  { value: "closed", label: "Хаагдсан" },
] as const;
const ORDER = Object.keys(STAGES) as SpecialRequestStage[];
const NOTE_MAX = 2000;

/** Admin-Special: тусгай үйлчилгээний хүсэлт. */
export function AdminSpecial() {
  return (
    <QueuePanel
      type="special_request"
      title="Хөдөлмөр зуучлалын тусгай үйлчилгээ"
      text="Нэр, байгууллагын мэдээлэл зөвхөн зуучлалын ажилтанд харагдана. Хоёр тал зөвшөөрсний дараа л уулзуулна."
      tabs={TABS}
      icon={Lock}
      empty="Идэвхтэй хүсэлт алга"
      head={() => ["Код", "Хүсэлт гаргагч", "Албан тушаал", "Явц", "Хүчинтэй", ""]}
      Row={RequestRow}
      Detail={RequestDetail}
    >
      <Notice tone="info" icon={ShieldCheck} iconSize={20} title="Ашиг сонирхлын зөрчил">
        Горилогчийн одоогийн болон өмнөх ажил олгогчтой холбохгүй. Тулгахаас өмнө жагсаалтаар шалгана.
      </Notice>
    </QueuePanel>
  );
}

function RequestRow({ item, now, link }: RowProps) {
  return (
    <>
      <th scope="row">{item.code}</th>
      <td>{item.requesterType && REQUESTERS[item.requesterType]}</td>
      <td>{item.specialRequest?.professionLabel}</td>
      <td>
        {item.specialRequest && (
          <>
            <Progress stage={item.specialRequest.stage} />
            <div className={"caption " + s.muted + " " + s.mt4}>{STAGES[item.specialRequest.stage]}</div>
          </>
        )}
      </td>
      <td>
        <Valid until={item.dueAt} now={now} />
      </td>
      <td>
        <ButtonLink {...link} size="sm" variant="sec" aria-label={`Нээх: ${item.code}, ${item.specialRequest?.professionLabel}`}>
          Нээх
        </ButtonLink>
      </td>
    </>
  );
}

/** 5 шатны зурвас. Утга нь доорх текстэд тул дэлгэц уншигчид нуусан. */
function Progress({ stage }: { stage: SpecialRequestStage }) {
  const now = ORDER.indexOf(stage);
  return (
    <ol className={s.steps + " " + a.progress} aria-hidden="true">
      {ORDER.map((id, index) => (
        <li key={id} data-done={index <= now || undefined} />
      ))}
    </ol>
  );
}

function Valid({ until, now }: { until: string; now: number }) {
  const expired = Date.parse(until) < now;
  return (
    <span className={cx("small", a.wait, expired && a.late)}>
      <Icon icon={Clock} size={14} />
      {expired ? `${formatDate(until)} дууссан` : `${formatDate(until)} хүртэл`}
    </span>
  );
}

function RequestDetail({ id, ...rest }: DetailProps) {
  const query = useAdminSpecialRequest(id);
  if (!query.data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Хүсэлтийн дэлгэрэнгүй" />;
  return <RequestCard request={query.data} now={query.dataUpdatedAt} {...rest} />;
}

/** Шат ахиулахад сануулах дүрэм (/special-services, Admin-Special). */
const STAGE_RULES: Partial<Record<SpecialRequestStage, string>> = {
  matching: "Горилогчийн одоогийн болон өмнөх ажил олгогчтой холбохгүйг жагсаалтаар шалгасан байх ёстой.",
  talking: "Горилогчийн одоогийн болон өмнөх ажил олгогчтой холбохгүйг жагсаалтаар шалгасан байх ёстой.",
  meeting: "Хоёр тал зөвшөөрсний дараа л уулзуулна.",
};

function RequestCard({ request, now, openedRef, onDecided }: { request: AdminSpecialRequest; now: number } & Omit<DetailProps, "id">) {
  const heading = useRef<HTMLHeadingElement>(null);
  useFocusOnOpen(heading, openedRef);
  const update = useUpdateAdminSpecialRequest(request.id);
  const toast = useToast();
  const decision = useDecision<"stage" | "close" | "reopen">(heading);
  const [stage, setStage] = useState(request.stage);
  const note = useNote(request.note, (text) => update.mutateAsync({ note: text }));
  const active = request.status === "active";
  async function save(body: Parameters<typeof update.mutateAsync>[0], text: string) {
    const done = await decision.run(() => update.mutateAsync(body));
    if (done) {
      toast.show({ text });
      onDecided();
    }
    return done;
  }
  const rows: [string, React.ReactNode][] = [
    ["Хүсэлт гаргагч", `${request.requester.name} · ${REQUESTERS[request.requesterType]}`],
    [
      "Утас",
      <>
        {request.requester.phone} · <CallLink phone={request.requester.phone} />
      </>,
    ],
    ["Имэйл", request.requester.email],
    ["Салбар", request.industryGroup.label],
    ["Одоогийн ажил олгогч", request.currentEmployer],
    ["Өмнөх ажил олгогч", request.previousEmployers.join(", ")],
    ["Холбогдох цаг", request.preferredContactTime?.label],
    ["Ирсэн", formatDateTime(request.createdAt)],
    ["Хүчинтэй", <Valid key="valid" until={request.validUntil} now={now} />],
  ];
  return (
    <section className={"hr-card " + s.pad} aria-labelledby="request-title">
      <h2 id="request-title" ref={heading} tabIndex={-1} className={"section-title " + s.focusTarget}>
        {request.code} · {request.profession.label}
      </h2>
      {request.decided && (
        <p className={"caption " + s.muted}>
          Сүүлд өөрчилсөн: {decidedText(request.decided)}
        </p>
      )}
      <ol className={s.steps} aria-label="Явц">
        {ORDER.map((id, index) => (
          <li
            key={id}
            className="caption"
            data-done={index < ORDER.indexOf(request.stage) || undefined}
            aria-current={id === request.stage ? "step" : undefined}
          >
            {STAGES[id]}
          </li>
        ))}
      </ol>
      <div className={a.half}>
        <Facts rows={rows} />
        <div className={a.checks}>
          {active && (
            <Select
              label="Шат"
              value={stage}
              onChange={(event) => setStage(event.target.value as SpecialRequestStage)}
            >
              {ORDER.map((value) => (
                <option key={value} value={value}>
                  {STAGES[value]}
                </option>
              ))}
            </Select>
          )}
          <Textarea
            label="Тэмдэглэл"
            rows={2}
            placeholder="Ярианы тэмдэглэл"
            maxLength={note.value.length > NOTE_MAX * 0.8 ? NOTE_MAX : undefined}
            value={note.value}
            onChange={(event) => note.change(event.target.value.slice(0, NOTE_MAX))}
            onBlur={() => void note.save()}
            saveStatus={note.status}
            error={note.error}
          />
        </div>
      </div>
      <div className={a.actions}>
        {active ? (
          <>
            <Button disabled={stage === request.stage} onClick={(event) => decision.ask("stage", event.currentTarget)}>
              Шат хадгалах
            </Button>
            <Button variant="danger" onClick={(event) => decision.ask("close", event.currentTarget)}>
              Хүсэлтийг хаах
            </Button>
          </>
        ) : (
          <Button variant="sec" onClick={(event) => decision.ask("reopen", event.currentTarget)}>
            Дахин нээх
          </Button>
        )}
      </div>
      {decision.asking === "stage" && (
        <ConfirmDialog
          {...decision.dialog}
          tone="pri"
          title={`«${STAGES[stage]}» шатанд шилжүүлэх үү?`}
          description={STAGE_RULES[stage] ?? "Хүсэлтийн явц шинэчлэгдэнэ."}
          confirmLabel="Шилжүүлэх"
          confirmingLabel="Хадгалж байна…"
          onConfirm={() => save({ stage }, "Шатыг шинэчиллээ.")}
        />
      )}
      {decision.asking === "close" && (
        <ConfirmDialog
          {...decision.dialog}
          title="Хүсэлтийг хаах уу?"
          description="Хүсэлт «Хаагдсан» хэсэгт шилжинэ. Дараа нь дахин нээж болно."
          confirmLabel="Хаах"
          confirmingLabel="Хааж байна…"
          onConfirm={() => save({ status: "closed" }, "Хүсэлтийг хаалаа.")}
        />
      )}
      {decision.asking === "reopen" && (
        <ConfirmDialog
          {...decision.dialog}
          tone="pri"
          title="Хүсэлтийг дахин нээх үү?"
          description="Хүсэлт «Идэвхтэй» хэсэгт буцна."
          confirmLabel="Дахин нээх"
          confirmingLabel="Нээж байна…"
          onConfirm={() => save({ status: "active" }, "Хүсэлтийг дахин нээлээ.")}
        />
      )}
    </section>
  );
}
