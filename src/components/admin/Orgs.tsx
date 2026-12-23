"use client";
import { Building2, Clock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { PanelError, PanelLoading } from "@/components/dashboard/PanelState";
import { useNote } from "@/components/dashboard/useNote";
import { VERIFICATION } from "@/components/employer/Dashboard";
import { Button } from "@/components/ui/Button";
import { Checkbox, CheckboxGroup } from "@/components/ui/Checkbox";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Notice } from "@/components/ui/Notice";
import { Tag } from "@/components/ui/Tag";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { errorText } from "@/lib/api/errors";
import { useAdminOrg, useUpdateAdminOrg } from "@/lib/api/queries/admin";
import type { AdminOrg } from "@/lib/api/schema";
import { formatDate, formatDateTime, formatTime } from "@/lib/format/date";
import { CallLink, decidedText, Facts, ReasonDialog, useDecision, useFocusOnOpen, WaitOrDecided } from "./parts";
import { QueuePanel, type DetailProps, type RowProps } from "./QueuePanel";
import s from "@/components/dashboard/Panel.module.css";
import t from "@/components/dashboard/Table.module.css";
import a from "./admin.module.css";

const TABS = [
  { value: "pending", label: "Хүлээгдэж буй" },
  { value: "verified", label: "Баталгаажсан" },
  { value: "rejected", label: "Татгалзсан" },
] as const;
const CHECKS = [
  ["registryMatch", "Улсын бүртгэлд регистр, нэр таарч байна"],
  ["phoneConfirmed", "Холбогдох хүнтэй утсаар ярьсан"],
  ["hiringNeedConfirmed", "Ажилтан авах бодит хэрэгцээ байгааг тодруулсан"],
] as const;
const NOTE_MAX = 2000;

/** Admin-Orgs: байгууллага баталгаажуулах. */
export function AdminOrgs() {
  return (
    <QueuePanel
      type="org_verification"
      title="Байгууллага баталгаажуулах"
      text="Шинэ бүртгэлийг утсаар холбогдож, улсын бүртгэлээр шалгаад баталгаажуулна."
      tabs={TABS}
      icon={Building2}
      empty="Хүлээгдэж буй байгууллага алга"
      head={(open) => ["Байгууллага", "Холбогдох хүн", "Зар", open ? "Хүлээсэн" : "Шийдсэн"]}
      Row={OrgRow}
      autoSelect
      Detail={OrgDetail}
    />
  );
}

function OrgRow({ item, open, now, link }: RowProps) {
  return (
    <>
      <th scope="row">
        <Link {...link} className={"body-strong " + t.title}>
          {item.title}
        </Link>
        <div className={"caption " + s.muted}>{[item.subtitle, item.org?.industry.label].filter(Boolean).join(" · ")}</div>
      </th>
      <td>
        {item.org?.contactName}
        <div className={"caption " + s.muted}>{item.org?.phone}</div>
      </td>
      <td>{item.org?.pendingJobsCount ? `${item.org.pendingJobsCount} зар хүлээгдэж буй` : "—"}</td>
      <td>
        <WaitOrDecided item={item} open={open} now={now} />
      </td>
    </>
  );
}

function OrgDetail({ id, ...rest }: DetailProps) {
  const query = useAdminOrg(id);
  if (!query.data) return query.isError ? <PanelError retry={() => query.refetch()} /> : <PanelLoading title="Байгууллагын мэдээлэл" />;
  return <OrgCard org={query.data} {...rest} />;
}

function OrgCard({ org, openedRef, onDecided }: { org: AdminOrg } & Omit<DetailProps, "id">) {
  const heading = useRef<HTMLHeadingElement>(null);
  const checks = useRef<HTMLDivElement>(null);
  useFocusOnOpen(heading, openedRef);
  const update = useUpdateAdminOrg(org.id);
  const toast = useToast();
  const decision = useDecision<"verify" | "reject" | "reopen">(heading);
  const [checklist, setChecklist] = useState(org.checklist);
  const [checkError, setCheckError] = useState("");
  const note = useNote(org.note, (text) => update.mutateAsync({ note: text }));
  const pending = org.verificationStatus === "pending";
  const status = VERIFICATION[org.verificationStatus];

  async function check(key: keyof typeof checklist, value: boolean) {
    const next = { ...checklist, [key]: value };
    setChecklist(next);
    setCheckError("");
    try {
      await update.mutateAsync({ checklist: next });
    } catch (error) {
      setChecklist((current) => ({ ...current, [key]: !value }));
      setCheckError(errorText(error));
    }
  }
  async function decide(body: Parameters<typeof update.mutateAsync>[0], text: string, field?: string) {
    const done = await decision.run(() => update.mutateAsync({ checklist, note: note.value.trim() || null, ...body }), field);
    if (done) {
      toast.show({ text });
      onDecided();
    }
    return done;
  }
  /** «Дахин залгах»: хэзээ холбогдож чадаагүйг тэмдэглэлд нэмнэ (artboard-ын «огноо цаг — юу болсон» хэлбэрээр). */
  async function callAgain() {
    const now = Date.now();
    const next = [`${formatDate(now)} ${formatTime(now)} — Холбогдож чадсангүй, дахин залгана.`, note.value.trim()].filter(Boolean).join("\n").slice(0, NOTE_MAX);
    note.change(next);
    if (await note.save(next)) toast.show({ text: "Тэмдэглэлд нэмлээ." });
  }

  return (
    <section className={"hr-card " + s.pad} aria-labelledby="org-title">
      <div className={s.between}>
        <div className={a.org}>
          <CompanyLogo name={org.name} src={org.logoUrl} size={40} decorative />
          <div>
            <h2 id="org-title" ref={heading} tabIndex={-1} className={"section-title " + s.focusTarget}>
              {org.name}
            </h2>
            <p className={"caption " + s.muted}>Бүртгүүлсэн: {formatDateTime(org.createdAt)}</p>
          </div>
        </div>
        <Tag tone={status.tone}>{status.label}</Tag>
      </div>
      {!pending && org.decided && (
        <div className={a.notices}>
          <Notice tone={org.verificationStatus === "verified" ? "ok" : "bad"} title={`${status.label}: ${decidedText(org.decided)}`}>
            {org.rejectReason ?? "Байгууллага зар нийтлэх, горилогчийн санг ашиглах эрхтэй."}
          </Notice>
        </div>
      )}
      <div className={a.half}>
        <Facts
          rows={[
            ["Регистр", org.registerNumber],
            ["Чиглэл", org.industry.label],
            ["Холбогдох хүн", [org.contactName, org.contactPosition].filter(Boolean).join(" · ")],
            [
              "Утас",
              <>
                {org.phone} · <CallLink phone={org.phone} />
              </>,
            ],
            ["Имэйл", org.email],
            ["Гэрээ", `${org.contract.contractCode} · ${formatDateTime(org.contract.acceptedAt)}`],
          ]}
        />
        <div ref={checks} className={a.checks}>
          <CheckboxGroup legend={<span className="subhead">Шалгах жагсаалт</span>} error={checkError}>
            {CHECKS.map(([key, label]) => (
              <Checkbox key={key} label={label} checked={checklist[key]} disabled={!pending} onChange={(event) => void check(key, event.target.checked)} />
            ))}
          </CheckboxGroup>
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
      {org.verificationStatus !== "verified" && (
        <div className={a.actions}>
          {pending ? (
            <>
              <Button
                icon={ShieldCheck}
                onClick={(event) => {
                  if (CHECKS.every(([key]) => checklist[key])) return decision.ask("verify", event.currentTarget);
                  setCheckError("Шалгах жагсаалтыг бүрэн тэмдэглэнэ үү.");
                  checks.current?.querySelector<HTMLInputElement>("input:not(:checked)")?.focus();
                }}
              >
                Баталгаажуулах
              </Button>
              <Button variant="danger" onClick={(event) => decision.ask("reject", event.currentTarget)}>
                Татгалзах
              </Button>
              <Button variant="ghost" icon={Clock} onClick={() => void callAgain()}>
                Дахин залгах
              </Button>
              {org.pendingJobsCount > 0 && (
                <p className={["caption", s.muted, a.right].join(" ")}>Баталгаажуулмагц хүлээгдэж буй {org.pendingJobsCount} зар хянах дараалалд орно.</p>
              )}
            </>
          ) : (
            <Button variant="sec" onClick={(event) => decision.ask("reopen", event.currentTarget)}>
              Дахин хянах
            </Button>
          )}
        </div>
      )}
      {decision.asking === "verify" && (
        <ConfirmDialog
          {...decision.dialog}
          tone="pri"
          title="Байгууллагыг баталгаажуулах уу?"
          description="Ажил олгогчид мэдэгдэл очиж, илгээсэн зарууд нь хянах дараалалд орно."
          confirmLabel="Баталгаажуулах"
          confirmingLabel="Баталгаажуулж байна…"
          onConfirm={() => decide({ status: "verified" }, "Байгууллагыг баталгаажууллаа.")}
        />
      )}
      {decision.asking === "reject" && (
        <ReasonDialog
          {...decision.dialog}
          title="Байгууллагаас татгалзах уу?"
          description="Шалтгаан ажил олгогчид мессежээр очно. Байгууллага зар нийтлэх боломжгүй болно."
          label="Татгалзсан шалтгаан"
          placeholder="Жишээ: Регистрийн дугаар улсын бүртгэлд олдсонгүй."
          required="Татгалзсан шалтгаанаа бичнэ үү."
          confirmLabel="Татгалзах"
          confirmingLabel="Татгалзаж байна…"
          onReason={(rejectReason) => decide({ status: "rejected", rejectReason }, "Татгалзсан шийдвэрийг хадгаллаа.", "rejectReason")}
        />
      )}
      {decision.asking === "reopen" && (
        <ConfirmDialog
          {...decision.dialog}
          tone="pri"
          title="Дахин хянах уу?"
          description="Байгууллага «Хүлээгдэж буй» төлөвт шилжиж, дараалалд орно."
          confirmLabel="Дахин хянах"
          confirmingLabel="Хадгалж байна…"
          onConfirm={() => decide({ status: "pending" }, "Байгууллага дараалалд орлоо.")}
        />
      )}
    </section>
  );
}
