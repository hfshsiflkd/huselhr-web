import { useWatch, type Control } from "react-hook-form";
import { useAuth } from "@/components/auth/context";
import { Button } from "@/components/ui/Button";
import { JobCard, JobList, JobSaveButton } from "@/components/ui/JobCard";
import { useEmployerJobs } from "@/lib/api/queries/employer";
import type { Taxonomies } from "@/lib/api/schema";
import { toSalary, type JobValues } from "@/lib/forms/job";
import { workDaysLabel } from "@/lib/jobs/view";
import s from "./post.module.css";

const labelOf = (items: { id: string; label: string }[], id: string) => items.find((item) => item.id === id)?.label ?? "";

/** «Горилогчид таны зар ингэж харагдана»: нийтийн JobCard. Товч нь ажиллахгүй тул `inert`. */
export function JobPreview({ control, tx }: { control: Control<JobValues>; tx: Taxonomies }) {
  const values = useWatch({ control }) as JobValues;
  const org = useAuth()?.user?.org;
  const openJobs = useEmployerJobs().data?.counts.open;
  const meta = [
    labelOf(tx.locations, values.locationId),
    workDaysLabel(labelOf(tx.workDays, values.workDaysId)),
    labelOf(tx.workModes, values.workModeId),
    labelOf(tx.schedules, values.scheduleId),
  ].filter(Boolean);
  const level = labelOf(tx.levels, values.levelId);
  return (
    <div className={s.preview} inert>
      <JobList>
        <JobCard
          title={values.title.trim() || "Албан тушаалын нэр"}
          href="#"
          company={{ name: org?.name ?? "", logoSrc: org?.logoUrl ?? undefined, openJobs }}
          salary={toSalary(values)}
          dateLabel="Өнөөдөр"
          meta={meta}
          tags={level ? [level] : []}
          urgent={values.urgent}
          isNew
          save={<JobSaveButton saved={false} />}
          applyAction={<Button variant="sec">Анкет илгээх</Button>}
        />
      </JobList>
    </div>
  );
}
