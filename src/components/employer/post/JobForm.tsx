"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form";
import { FormFailureNotice } from "@/components/pages/FormFailureNotice";
import { Button } from "@/components/ui/Button";
import { Checkbox, CheckboxGroup } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Segmented } from "@/components/ui/Segmented";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { contractById } from "@/config/legal";
import { useCreateEmployerJob, useUpdateEmployerJob } from "@/lib/api/queries/employer";
import type { EmployerJobDetail, EmployerJobDraft, Taxonomies } from "@/lib/api/schema";
import {
  formatAmountInput,
  JOB_DEFAULTS,
  jobDraftSchema,
  jobSchema,
  toJobBody,
  toJobDraftBody,
  usesMax,
  usesMin,
  type JobExtras,
  type JobValues,
  type SalaryKind,
} from "@/lib/forms/job";
import { applyServerErrors, type FormFailure } from "@/lib/forms/serverErrors";
import { JobPreview } from "./JobPreview";
import s from "@/components/dashboard/Panel.module.css";
import p from "./post.module.css";

const contract = contractById("employer");
const FIELDS = Object.keys(JOB_DEFAULTS) as FieldPath<JobValues>[];
const SALARY_KINDS: { value: SalaryKind; label: string }[] = [
  { value: "range", label: "Муж" },
  { value: "min", label: "…-аас" },
  { value: "max", label: "… хүртэл" },
  { value: "negotiable", label: "Тохиролцоно" },
];

export type SubmittedJob = Pick<EmployerJobDetail, "title" | "orderCode">;

export interface JobFormProps {
  tx: Taxonomies;
  title: string;
  initial?: { values: JobValues; extras: JobExtras };
  /** Засаж буй зар, ноорог. Байхгүй бол шинэ захиалга. */
  jobId?: string;
  /** Илгээсэн зарыг ноорог болгохгүй (409). */
  canDraft?: boolean;
  /** Маягтын дээрх мэдэгдэл (буцаагдсан шалтгаан, дахин хянагдах). */
  notice?: React.ReactNode;
  onSubmitted: (job: SubmittedJob) => void;
}

/** Emp-Post: 3 хэсэгтэй маягт, баруун талд урьдчилан харах карт. */
export function JobForm({ tx, title, initial, jobId, canDraft = true, notice, onSubmitted }: JobFormProps) {
  const create = useCreateEmployerJob();
  const update = useUpdateEmployerJob();
  const toast = useToast();
  /** Эхний «Ноорог хадгалах»-аас хойш ижил ноорогийг шинэчилнэ. */
  const [savedId, setSavedId] = useState(jobId);
  const [failure, setFailure] = useState<FormFailure | null>(null);
  const [saving, setSaving] = useState(false);
  const form = useForm<JobValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: initial?.values ?? JOB_DEFAULTS,
    reValidateMode: "onBlur",
  });
  const { errors, isSubmitting } = form.formState;
  const [kind, schedule] = useWatch({ control: form.control, name: ["salaryKind", "scheduleId"] });
  const field = form.register;

  type Body = Parameters<typeof create.mutateAsync>[0];
  async function send(body: Body) {
    setFailure(null);
    try {
      return await (savedId ? update.mutateAsync({ id: savedId, body }) : create.mutateAsync(body));
    } catch (error) {
      setFailure(applyServerErrors(error, form.setError, FIELDS, undefined, { salary: usesMin(kind) ? "salaryMin" : "salaryMax" }));
    }
  }

  const submit = form.handleSubmit(async (values) => {
    const job = await send(toJobBody(values, initial?.extras));
    if (job) onSubmitted(job as EmployerJobDetail);
  });

  async function saveDraft() {
    if (saving || isSubmitting) return;
    const values = form.getValues();
    form.clearErrors();
    const { error } = jobDraftSchema.safeParse(values);
    if (error) {
      error.issues.forEach((issue, index) =>
        form.setError(issue.path[0] as FieldPath<JobValues>, { message: issue.message }, { shouldFocus: index === 0 }),
      );
      return;
    }
    setSaving(true);
    const draft = await send(toJobDraftBody(values, initial?.extras));
    setSaving(false);
    if (!draft) return;
    setSavedId((draft as EmployerJobDraft).id);
    toast.show({ text: "Ноорог хадгалагдлаа" });
  }

  const select = (name: FieldPath<JobValues>, label: string, items: { id: string; label: string }[], optional = false) => (
    <Select label={label} optional={optional} required={!optional} error={errors[name]?.message} {...field(name)}>
      <option value="">{optional ? "Сонгоогүй" : "Сонгоно уу"}</option>
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.label}
        </option>
      ))}
    </Select>
  );
  const amount = (name: "salaryMin" | "salaryMax", label: string, enabled: boolean) => (
    <Input
      label={label}
      inputMode="numeric"
      autoComplete="off"
      required={enabled}
      disabled={!enabled}
      hint={enabled && schedule === "daily" ? "Нэг өдрийн цалин" : undefined}
      error={enabled ? errors[name]?.message : undefined}
      {...field(name, { onBlur: (event) => form.setValue(name, formatAmountInput(event.target.value)) })}
    />
  );

  return (
    <div className={p.split}>
      <section className={"hr-card " + s.pad + " " + p.main}>
        <h1 className="page-title-sm">{title}</h1>
        <p className={"small " + s.muted + " " + s.mt4}>
          Тохирох хүнээ сонгоход нөлөөлөх тул мэдээллээ бүрэн, зөв бөглөнө үү.
        </p>
        {notice && <div className={s.mt16}>{notice}</div>}
        <form noValidate onSubmit={submit} aria-label={title}>
          <h2 className={"subhead " + s.mt24}>1. Ажлын байр</h2>
          <div className={s.formGrid + " " + s.mt12}>
            <div className={s.wide}>
              <Input label="Албан тушаалын нэр" required maxLength={120} error={errors.title?.message} {...field("title")} />
            </div>
            {select("professionId", "Ажил мэргэжил", tx.professions)}
            {select("levelId", "Албан тушаалын түвшин", tx.levels)}
            <Input
              label="Авах хүний тоо"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              required
              error={errors.headcount?.message}
              {...field("headcount")}
            />
            {select("locationId", "Байршил", tx.locations)}
            {select("startTimingId", "Ажилд орох хугацаа", tx.startTimings)}
            <div className="hr-field">
              <CheckboxGroup legend="Нэмэлт">
                <div className={p.checks}>
                  <Checkbox label={<span>Яаралтай авна</span>} {...field("urgent")} />
                  <Checkbox label={<span>Өөрийн автомашинтай байх</span>} {...field("requiresCar")} />
                </div>
              </CheckboxGroup>
            </div>
          </div>

          <h2 className={"subhead " + s.mt24}>2. Цалин, ажлын нөхцөл</h2>
          <div className={s.formGrid + " " + s.mt12}>
            <div className={"hr-field " + s.wide}>
              <span className="hr-label" id="salary-kind">
                Цалингийн хэлбэр
              </span>
              <Controller
                control={form.control}
                name="salaryKind"
                render={({ field: { value, onChange } }) => (
                  <Segmented<SalaryKind>
                    aria-labelledby="salary-kind"
                    options={SALARY_KINDS}
                    value={value}
                    onValueChange={(next) => {
                      onChange(next);
                      form.clearErrors(["salaryMin", "salaryMax"]);
                    }}
                  />
                )}
              />
            </div>
            {amount("salaryMin", "Доод цалин, ₮", usesMin(kind))}
            {amount("salaryMax", "Дээд цалин, ₮", usesMax(kind))}
            {select("scheduleId", "Ажлын цаг", tx.schedules)}
            {select("workDaysId", "7 хоногт ажиллах өдөр", tx.workDays)}
            {select("workModeId", "Ажиллах хэлбэр", tx.workModes)}
            {select("salesChannelId", "Борлуулалтын суваг", tx.salesChannels, true)}
          </div>

          <h2 className={"subhead " + s.mt24}>3. Үүрэг, шаардлага</h2>
          <div className={s.formGrid + " " + s.mt12}>
            <div className={s.wide}>
              <Textarea
                label="Гүйцэтгэх үүрэг"
                rows={4}
                required
                hint="Мөр бүр зарын дэлгэрэнгүйд тусдаа мөр болж харагдана."
                error={errors.duties?.message}
                {...field("duties")}
              />
            </div>
            <div className={s.wide}>
              <Textarea
                label="Тавигдах шаардлага"
                optional
                rows={4}
                placeholder="Боловсрол, туршлага, ур чадвар"
                error={errors.requirements?.message}
                {...field("requirements")}
              />
            </div>
          </div>

          <div className={s.mt24}>
            <CheckboxGroup legend="Гэрээний нөхцөл" hideLegend error={errors.termsAccepted?.message}>
              <Checkbox
                label={
                  <span>
                    Захиалга нь ажил олгогчийн гэрээний (
                    <Link href={`/contracts#${contract.id}`} target="_blank">
                      {contract.code}
                      <span className="hr-sr"> (шинэ цонх)</span>
                    </Link>
                    ) нөхцлөөр хийгдэнэ.
                  </span>
                }
                aria-invalid={errors.termsAccepted ? true : undefined}
                {...field("termsAccepted")}
              />
            </CheckboxGroup>
          </div>
          {failure && (
            <div className={s.mt24}>
              <FormFailureNotice failure={failure} />
            </div>
          )}
          <div className={[s.row, s.top, s.mt24].join(" ")}>
            <Button type="submit" variant="cta" size="lg" loading={isSubmitting}>
              Захиалга илгээх
            </Button>
            {canDraft && (
              <Button variant="sec" size="lg" loading={saving} loadingText="Хадгалж байна…" onClick={saveDraft}>
                Ноорог хадгалах
              </Button>
            )}
          </div>
        </form>
      </section>
      <aside className={p.aside} aria-label="Урьдчилан харах">
        <div className={"label " + s.muted}>Горилогчид таны зар ингэж харагдана</div>
        <JobPreview control={form.control} tx={tx} />
        <Notice tone="info" title="Шалгалт">
          Зуучлалын ажилтан зарыг шалгаад нийтэлнэ. Хууль бус шаардлага (нас, хүйсээр ялгаварлах гэх мэт) байвал
          засуулахаар буцаана.
        </Notice>
      </aside>
    </div>
  );
}
