"use client";
import Link from "next/link";
import { useState } from "react";
import { Copy, Flag, Mail } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FileUpload } from "@/components/ui/FileUpload";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Radio, RadioGroup } from "@/components/ui/Radio";
import { Tag } from "@/components/ui/Tag";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { useApplyToJob, useJob, useReportJob } from "@/lib/api/queries/public";
import { useProfile, useUploadCv } from "@/lib/api/queries/seeker";
import type { JobReportInput } from "@/lib/api/schema";
import { uploadHint, uploadLimits } from "@/config/uploads";
import { closeDialog } from "./navigation";
import { Window } from "./Window";
import s from "./dialogs.module.css";

export function Apply({ id }: { id: string }) {
  const { data: job, error } = useJob(id);
  const profile = useProfile();
  const apply = useApplyToJob(id);
  const upload = useUploadCv();
  const [message, setMessage] = useState("");
  const [fileError, setFileError] = useState("");
  const person = profile.data;
  const cv = upload.data ?? person?.cv;
  const busy = apply.isPending || upload.isPending;
  const title = "Анкет илгээх";
  function select(file: File) {
    if (busy) return;
    const limit = uploadLimits.cv;
    if (file.size > limit.maxBytes || !limit.formats.some((ext) => file.name.toLowerCase().endsWith("." + ext))) {
      setFileError("Файлын төрөл эсвэл хэмжээ тохирохгүй байна. " + uploadHint("cv"));
      return;
    }
    setFileError("");
    upload.mutate(file);
  }
  function submit() {
    if (!busy && person && job?.status === "open")
      apply.mutate({ message: message.trim() || undefined, cvFileId: cv?.id });
  }
  if (apply.isSuccess && job)
    return (
      <Window
        title={title}
        submit={
          <>
            <ButtonLink variant="sec" href="/me/applications">
              Илгээсэн өргөдөл харах
            </ButtonLink>
            <Button onClick={closeDialog}>Хаах</Button>
          </>
        }
      >
        <Notice tone="ok" title="Өргөдөл илгээгдлээ" role="status" iconSize={20}>
          «{job.title}» зарт таны анкет {job.company.name}-д очлоо. Ажил олгогч үзэхэд мэдэгдэл ирнэ.
        </Notice>
        <p className={`small ${s.note}`}>
          Ажил олгогч хариу өгөх үүрэггүй. Хэдэн хоног хүлээгээд дараагийн зараа сонгохыг зөвлөж байна.
        </p>
      </Window>
    );
  return (
    <Window
      title={title}
      busy={busy}
      dirty={!!message}
      error={error ?? profile.error ?? upload.error ?? apply.error}
      cancel
      submit={
        <Button
          variant="cta"
          loading={apply.isPending}
          disabled={!person || job?.status !== "open" || upload.isPending || !!fileError || upload.isError}
          onClick={submit}
        >
          Анкет илгээх
        </Button>
      }
    >
      {job && (
        <p className={`small ${s.text}`}>
          «{job.title}» · {job.company.name}
        </p>
      )}
      {job && job.status !== "open" && <Notice>Энэ зар хаагдсан.</Notice>}
      {person ? (
        <div className={s.stack}>
          <div className={`hr-card ${s.profile}`}>
            <div className={s.between}>
              <div>
                <div className="body-strong">{person.fullName}</div>
                <div className={`small ${s.text}`}>
                  {person.desiredJob.label} · {person.experience.label} · {person.location.label}
                </div>
              </div>
              <Tag tone="ok" size="sm">
                {person.kind === "quick" ? "Товч бүртгэл" : "Бүрэн анкет"}
              </Tag>
            </div>
            <Link href="/me/anket" className="hr-link small">
              Анкет засах
            </Link>
          </div>
          <FileUpload
            accept={uploadLimits.cv.formats.map((x) => "." + x).join(",")}
            onFileSelect={select}
            {...(fileError
              ? { state: "error" as const, error: fileError }
              : upload.isPending
                ? { state: "disabled" as const, reason: "Илгээж байна…" }
                : cv
                  ? {
                      state: "done" as const,
                      attached: true,
                      fileName: cv.fileName,
                      fileMeta: Math.ceil(cv.sizeBytes / 1024) + " KB · Анкеттай хамт очно",
                    }
                  : { state: "empty" as const, optional: true, meta: uploadHint("cv") })}
          />
          <Textarea
            label="Ажил олгогчид хэлэх үг"
            optional
            rows={3}
            placeholder="Яагаад энэ ажилд тохирох вэ?"
            value={message}
            readOnly={busy}
            onChange={(e) => setMessage(e.target.value.slice(0, 500))}
            hint="500 тэмдэгт хүртэл"
          />
        </div>
      ) : (
        profile.isPending && <span role="status">Уншиж байна…</span>
      )}
    </Window>
  );
}

const reasons = [
  ["payment_demand", "Төлбөр, мөнгө шаардсан"],
  ["fake", "Хуурамч зар, байгууллага"],
  ["discrimination", "Ялгаварлан гадуурхсан шаардлага"],
  ["other", "Бусад"],
] as const;
export function Report({ id }: { id: string }) {
  const { data: job, error } = useJob(id);
  const report = useReportJob(id);
  const toast = useToast();
  const [reason, setReason] = useState<JobReportInput["reason"]>("payment_demand");
  const [details, setDetails] = useState("");
  function submit() {
    if (!report.isPending)
      report.mutate(
        { reason, details: details.trim() || undefined },
        {
          onSuccess: () => {
            toast.show({ text: "Мэдээллийг хүлээн авлаа." });
            closeDialog();
          },
        },
      );
  }
  return (
    <Window
      title="Сэжигтэй зар мэдээлэх"
      cancel
      dirty={!!details}
      busy={report.isPending}
      error={error ?? report.error}
      submit={
        <Button icon={Flag} variant="danger" disabled={!job} loading={report.isPending} onClick={submit}>
          Мэдээлэх
        </Button>
      }
    >
      <p className={`small ${s.text}`}>«{job?.title}» · Таны мэдээллийг зуучлалын ажилтан нууцлалтай шалгана.</p>
      <div className={s.note}>
        <RadioGroup legend="Шалтгаан">
          <div className={s.group}>
            {reasons.map(([value, label]) => (
              <Radio
                name="reason"
                key={value}
                label={label}
                checked={reason === value}
                onChange={() => setReason(value)}
              />
            ))}
          </div>
        </RadioGroup>
      </div>
      <div className={s.note}>
        <Textarea
          label="Дэлгэрэнгүй"
          optional
          rows={3}
          placeholder="Юу болсныг товч бичнэ үү"
          value={details}
          onChange={(e) => setDetails(e.target.value.slice(0, 1000))}
        />
      </div>
    </Window>
  );
}

export function Share({ path }: { path: string }) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const company = path.startsWith("/companies/");
  const url = new URL(
    path,
    process.env.NEXT_PUBLIC_SITE_URL || (typeof window === "undefined" ? "http://localhost" : window.location.origin),
  ).href;
  async function copy() {
    if (pending) return;
    setPending(true);
    try {
      await navigator.clipboard.writeText(url);
      toast.show({ text: "Холбоосыг хууллаа." });
      closeDialog();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }
  const share = encodeURIComponent(url);
  return (
    <Window
      title={company ? "Байгууллага хуваалцах" : "Зар хуваалцах"}
      cancel
      busy={pending}
      submit={
        <Button icon={Copy} onClick={copy} loading={pending} loadingText="Хуулж байна…">
          Холбоос хуулах
        </Button>
      }
    >
      <Input
        label={company ? "Байгууллагын холбоос" : "Зарын холбоос"}
        readOnly
        value={url}
        onFocus={(event) => event.target.select()}
        error={failed ? "Холбоосыг сонгоод гараар хуулна уу." : undefined}
      />
      <div className={s.row}>
        <ButtonLink
          size="sm"
          variant="sec"
          target="_blank"
          rel="noopener noreferrer"
          href={"https://www.facebook.com/sharer/sharer.php?u=" + share}
        >
          Facebook
        </ButtonLink>
        <ButtonLink size="sm" variant="sec" href={"fb-messenger://share?link=" + share}>
          Messenger
        </ButtonLink>
        <ButtonLink size="sm" variant="sec" icon={Mail} href={"mailto:?body=" + share}>
          Имэйл
        </ButtonLink>
      </div>
    </Window>
  );
}
