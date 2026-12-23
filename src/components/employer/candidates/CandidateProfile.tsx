"use client";
import { Download, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Notice } from "@/components/ui/Notice";
import { ApiError } from "@/lib/api/errors";
import { useDownloadCv } from "@/lib/api/queries/employer";
import type { CandidateDetail, EmployerApplication } from "@/lib/api/schema";
import { candidateIdentity } from "@/lib/employer/candidate";
import { formatDateTime } from "@/lib/format/date";
import s from "@/components/dashboard/Panel.module.css";
import c from "./candidates.module.css";

/** Анкетын толгой: аватар, нэр (эсвэл мэргэжил), тайлбар, тохирлын оноо. */
export function CandidateHead({ candidate, subtitle, score }: { candidate: CandidateDetail; subtitle: string; score: number | null }) {
  const { title, initials } = candidateIdentity(candidate);
  return (
    <div className={c.person}>
      <span className="hr-avatar" aria-hidden="true">
        {initials}
      </span>
      <div className={s.grow}>
        <div className="card-title">{title}</div>
        <div className={"small " + s.ink}>{subtitle}</div>
      </div>
      {score !== null && (
        <div className="hr-cand__score">
          <b>{score}</b>
          <span>Тохирлын оноо</span>
        </div>
      )}
    </div>
  );
}

const labels = (items: { label: string }[], separator: string) => items.map((item) => item.label).join(separator);

/** Dlg-Cand-ийн талбарууд. Хоосон талбарын мөр гарахгүй. */
export function CandidateFacts({ candidate, application }: { candidate: CandidateDetail; application?: EmployerApplication }) {
  const { phone } = candidateIdentity(candidate);
  const { education, lastPosition } = candidate;
  const interview = application?.interview;
  const rows: [string, ReactNode][] = [
    [
      "Утас",
      phone ? (
        <>
          {phone} ·{" "}
          <a className={c.call} href={`tel:${phone.replace(/\s/g, "")}`}>
            Залгах
          </a>
        </>
      ) : (
        !candidate.contactVisible && "Горилогч саналыг зөвшөөрсний дараа харагдана"
      ),
    ],
    ["Туршлага", [candidate.experience.label, lastPosition && `Сүүлд: ${lastPosition}`].filter(Boolean).join(" · ")],
    ["Суваг", labels(candidate.salesChannels, ", ")],
    ["Бүтээгдэхүүн", labels(candidate.products, " · ")],
    ["Цалингийн хүлээлт", candidate.salaryExpectation?.label],
    ["Ажилд орох", candidate.startTiming?.label],
    ["Боловсрол", [education.level?.label, education.major].filter(Boolean).join(" · ")],
    ["Жолооны үнэмлэх", candidate.driverLicense?.label],
    [
      "Ярилцлага",
      interview &&
        [formatDateTime(interview.at), interview.format === "online" ? "Онлайн" : "Биечлэн", interview.address].filter(Boolean).join(" · "),
    ],
    ["Горилогчийн үг", application?.message && <span className={c.message}>{application.message}</span>],
  ];
  return (
    <dl className={"body " + s.kv + " " + c.kv}>
      {rows.map(
        ([label, value]) =>
          value && (
            <div key={label} className={c.row}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

/** CV файл. Холбоо барих мэдээлэл нуугдсан бол API `cv: null` буцаана. */
export function CandidateCv({ candidate }: { candidate: CandidateDetail }) {
  const download = useDownloadCv();
  const { cv } = candidate;
  if (!cv || !candidate.contactVisible) return null;
  return (
    <div className={s.mt16}>
      <div className="hr-file">
        <span className="hr-file__icon">
          <Icon icon={FileText} size={20} />
        </span>
        <div className="hr-file__body">
          <span className="hr-file__title">CV файл</span>
          <span className="hr-file__meta">
            {cv.format.toUpperCase()} · {Math.ceil(cv.sizeBytes / 1024)} KB
          </span>
        </div>
        <div className="hr-file__actions">
          <Button
            size="sm"
            variant="sec"
            icon={Download}
            loading={download.isPending}
            aria-label="CV файл татах"
            onClick={() => download.mutate({ id: candidate.id, format: cv.format })}
          >
            Татах
          </Button>
        </div>
      </div>
      {download.isError && (
        <div className={s.mt8}>
          <Notice role="alert" tone="bad">
            {download.error instanceof ApiError ? download.error.message : "Файл татаж чадсангүй. Дахин оролдоно уу."}
          </Notice>
        </div>
      )}
    </div>
  );
}
