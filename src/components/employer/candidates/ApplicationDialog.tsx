"use client";
import { Calendar } from "lucide-react";
import { useId, useRef, useState } from "react";
import { useNote } from "@/components/dashboard/useNote";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { Notice } from "@/components/ui/Notice";
import { Segmented } from "@/components/ui/Segmented";
import { APPLICATION_STATUSES } from "@/components/ui/StatusBadge";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { errorText } from "@/lib/api/errors";
import type { useUpdateEmployerApplication } from "@/lib/api/queries/employer";
import type { EmployerApplication } from "@/lib/api/schema";
import { STAGES, type Stage } from "@/lib/employer/candidate";
import { formatRelativeDate } from "@/lib/format/date";
import { CandidateCv, CandidateFacts, CandidateHead } from "./CandidateProfile";
import { InviteDialog } from "./InviteDialog";
import s from "@/components/dashboard/Panel.module.css";
import c from "./candidates.module.css";

const NOTE_MAX = 1000;

/**
 * Dlg-Cand: ирсэн өргөдлийн анкет, шат, дотоод тэмдэглэл. Шат шууд солигдож (optimistic), алдаа гарвал буцна.
 * Утсанд доороос гарна (`hr-dialog`, bundle.css).
 */
export function ApplicationDialog({
  application,
  update,
  onUpdated,
  now,
  onClose,
  returnFocus,
}: {
  /** Жагсаалтын кэшээс: optimistic шат энд шууд тусна. */
  application: EmployerApplication;
  update: ReturnType<typeof useUpdateEmployerApplication>;
  /** Хадгалсан өргөдөл: шүүлтээс гарч жагсаалтад байхгүй болсон ч цонх шинэ утгыг харуулна. */
  onUpdated: (application: EmployerApplication) => void;
  now: number;
  onClose: () => void;
  returnFocus: () => void;
}) {
  const { id, candidate, job, status, interview } = application;
  const stageId = useId();
  const toast = useToast();
  const [asking, setAsking] = useState<"invite" | "reject" | null>(null);
  const [error, setError] = useState("");
  const rejectRef = useRef<HTMLButtonElement>(null);
  const patch = async (body: Omit<Parameters<typeof update.mutateAsync>[0], "id">) => onUpdated(await update.mutateAsync({ id, ...body }));
  const note = useNote(application.employerNote, (employerNote) => patch({ employerNote }));
  const withdrawn = status === "withdrawn";

  async function setStage(next: Stage) {
    setError("");
    try {
      await patch({ status: next });
      toast.show({ text: `Шат: ${APPLICATION_STATUSES[next].employer}` });
      return true;
    } catch (e) {
      setError(errorText(e));
      return false;
    }
  }
  /** Ярилцлагын цаг тохироогүй бол эхлээд цаг асууна; татгалзахыг баталгаажуулна (горилогчид мэдэгдэл очно). */
  function choose(next: Stage) {
    if (next === "interview" && !interview) setAsking("invite");
    else if (next === "rejected") setAsking("reject");
    else void setStage(next);
  }

  return (
    <Dialog.Root
      open
      onOpenChange={async (open) => {
        if (!open && (await note.save())) onClose();
      }}
    >
      <Dialog.Content
        title="Горилогчийн анкет"
        size="lg"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocus();
        }}
      >
        <Dialog.Body>
          <CandidateHead
            candidate={candidate}
            subtitle={[candidate.desiredOccupations.join(", "), `«${job.title}» зарт`, formatRelativeDate(application.createdAt, now)].join(" · ")}
            score={application.matchScore}
          />
          {withdrawn ? (
            <div className={s.mt16}>
              <Notice>Горилогч өргөдлөө буцаасан тул шатыг өөрчлөх боломжгүй.</Notice>
            </div>
          ) : (
            <div className={c.seg + " " + s.mt16}>
              <span className="hr-label" id={stageId}>
                Шат
              </span>
              <Segmented
                aria-labelledby={stageId}
                activation="manual"
                value={status}
                onValueChange={(next) => choose(next as Stage)}
                options={STAGES.map((value) => ({ value, label: APPLICATION_STATUSES[value].employer }))}
              />
              {error && (
                <Notice role="alert" tone="bad">
                  {error}
                </Notice>
              )}
            </div>
          )}
          <CandidateFacts candidate={candidate} application={application} />
          <CandidateCv candidate={candidate} />
          {!withdrawn && (
            <div className={s.mt16}>
              <Textarea
                label="Дотоод тэмдэглэл"
                optional
                rows={2}
                maxLength={note.value.length > NOTE_MAX * 0.8 ? NOTE_MAX : undefined}
                placeholder="Зөвхөн танай байгууллагад харагдана"
                value={note.value}
                onChange={(event) => note.change(event.target.value.slice(0, NOTE_MAX))}
                onBlur={() => void note.save()}
                saveStatus={note.status}
                error={note.error}
              />
            </div>
          )}
        </Dialog.Body>
        {!withdrawn && (
          <Dialog.Footer>
            <Button ref={rejectRef} variant="danger" disabled={status === "rejected"} onClick={() => setAsking("reject")}>
              Татгалзах
            </Button>
            <Button icon={Calendar} onClick={() => setAsking("invite")}>
              {interview ? "Ярилцлагын цаг өөрчлөх" : "Ярилцлагад урих"}
            </Button>
          </Dialog.Footer>
        )}
        {asking === "invite" && (
          <InviteDialog
            interview={interview}
            onClose={() => setAsking(null)}
            onSubmit={async (body) => {
              setError("");
              await patch({ status: "interview", interview: body });
              toast.show({ text: interview ? "Ярилцлагын цагийг өөрчиллөө" : "Горилогчийг ярилцлагад урилаа" });
            }}
          />
        )}
        <ConfirmDialog
          open={asking === "reject"}
          onOpenChange={(open) => !open && setAsking(null)}
          returnFocusRef={rejectRef}
          title="Өргөдлөөс татгалзах уу?"
          description="Горилогчид «Сонгогдоогүй» гэж мэдэгдэнэ. Шатыг дараа дахин өөрчилж болно."
          confirmLabel="Татгалзах"
          confirmingLabel="Татгалзаж байна…"
          error={error}
          onConfirm={() => setStage("rejected")}
        />
      </Dialog.Content>
    </Dialog.Root>
  );
}
