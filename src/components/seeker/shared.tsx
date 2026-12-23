import { FileText } from "lucide-react";
import { SkeletonItem } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ButtonLink } from "@/components/ui/Button";
import { JobCard } from "@/components/ui/JobCard";
import { Save } from "@/components/dialogs/SaveFollow";
import { type Job, jobPath, toJobCardProps } from "@/lib/jobs/view";
import { ApiError } from "@/lib/api/errors";
import s from "./Panel.module.css";

export function missingProfile(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}
export function PanelState({
  loading,
  empty,
  retry,
  href = "/me/anket",
}: {
  loading?: boolean;
  empty?: string;
  retry?: () => void;
  href?: string;
}) {
  if (loading)
    return (
      <>
        <h1 className="hr-sr">Миний самбар</h1>
        <SkeletonItem />
        <SkeletonItem />
        <SkeletonItem />
      </>
    );
  return (
    <section className="hr-card">
      {empty ? (
        <EmptyState icon={FileText} title={empty} headingLevel={1}>
          <ButtonLink href={href}>{href === "/me/anket" ? "Анкет бөглөх" : "Хэсэг рүү буцах"}</ButtonLink>
        </EmptyState>
      ) : (
        <ErrorState title="Мэдээлэл ачаалж чадсангүй" headingLevel={1} onRetry={retry} />
      )}
    </section>
  );
}
export function Jobs({ items, now, headingLevel = 2 }: { items: Job[]; now: number; headingLevel?: 2 | 3 }) {
  return (
    <div className="hr-joblist">
      {items.map((job) => (
        <JobCard
          key={job.id}
          headingLevel={headingLevel}
          {...toJobCardProps(job, now)}
          applyHref={jobPath(job) + "?apply=1"}
          save={<Save id={job.id} />}
        />
      ))}
    </div>
  );
}
export function Progress({ value }: { value: number }) {
  return (
    <div
      role="progressbar"
      aria-label="Анкетын бүрдэл"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={s.bar}
    >
      <span style={{ width: value + "%" }} />
    </div>
  );
}
