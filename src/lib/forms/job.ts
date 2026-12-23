/**
 * Emp-Post маягт: захиалга илгээх (`JobInput`) ба ноорог хадгалах (`JobDraftInput`). Хоёулаа ижил утгыг шалгана:
 * ноорогт зөвхөн нэр заавал, бөглөсөн талбар нь мөн дүрмээр шалгагдана. Мессежүүд mock-ийнхтой ижил.
 */
import { z } from "zod";
import type { BodyOf } from "@/lib/api/queries/types";
import type { EmployerJobDetail, EmployerJobDraft, Salary } from "@/lib/api/schema";
import { formatTugrik } from "@/lib/format/salary";
import { FORM_MSG } from "./messages";

export type SalaryKind = "range" | "min" | "max" | "negotiable";

const text = z.string();
const base = z.object({
  title: text,
  professionId: text,
  levelId: text,
  headcount: text,
  locationId: text,
  startTimingId: text,
  urgent: z.boolean(),
  requiresCar: z.boolean(),
  salaryKind: z.enum(["range", "min", "max", "negotiable"]),
  salaryMin: text,
  salaryMax: text,
  scheduleId: text,
  workDaysId: text,
  workModeId: text,
  salesChannelId: text,
  /** Мөр бүр нэг үүрэг, шаардлага. */
  duties: text,
  requirements: text,
  termsAccepted: z.boolean(),
});

export type JobValues = z.infer<typeof base>;
type JobInput = Extract<BodyOf<"/employer/jobs", "post">, { draft: false }>;
type JobDraftInput = Extract<BodyOf<"/employer/jobs", "post">, { draft: true }>;

export const JOB_DEFAULTS: JobValues = {
  title: "",
  professionId: "",
  levelId: "",
  headcount: "",
  locationId: "",
  startTimingId: "",
  urgent: false,
  requiresCar: false,
  salaryKind: "range",
  salaryMin: "",
  salaryMax: "",
  scheduleId: "",
  workDaysId: "",
  workModeId: "",
  salesChannelId: "",
  duties: "",
  requirements: "",
  termsAccepted: false,
};

/** «2,500,000», «2 500 000₮» → 2500000. Хоосон бол null, тоо биш бол NaN. */
export function parseAmount(value: string): number | null {
  const digits = value.replace(/[\s,₮]/g, "");
  if (!digits) return null;
  return /^\d{1,12}$/.test(digits) && Number(digits) > 0 ? Number(digits) : NaN;
}

/** Талбараас гарахад «2,500,000» болгоно. Буруу утгыг хэвээр үлдээнэ. */
export function formatAmountInput(value: string): string {
  const amount = parseAmount(value);
  return amount ? formatTugrik(amount) : value.trim();
}

export function splitLines(value: string): string[] {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

const REQUIRED: [keyof JobValues, string][] = [
  ["professionId", "Мэргэжлээ сонгоно уу."],
  ["levelId", "Түвшнээ сонгоно уу."],
  ["headcount", "Авах хүний тоогоо оруулна уу."],
  ["locationId", "Ажлын байршлаа сонгоно уу."],
  ["startTimingId", "Ажилд орох хугацаагаа сонгоно уу."],
  ["scheduleId", "Ажлын цагаа сонгоно уу."],
  ["workDaysId", "Ажлын өдрөө сонгоно уу."],
  ["workModeId", "Ажлын хэлбэрээ сонгоно уу."],
  ["duties", "Гүйцэтгэх үүргийг бичнэ үү."],
];

/** Сонгосон хэлбэрт хэрэгтэй цалингийн талбарууд. */
export const usesMin = (kind: SalaryKind) => kind === "range" || kind === "min";
export const usesMax = (kind: SalaryKind) => kind === "range" || kind === "max";

function rules(draft: boolean) {
  return (values: JobValues, ctx: z.RefinementCtx) => {
    const fail = (path: keyof JobValues, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    const title = values.title.trim();
    if (!title) fail("title", "Албан тушаалын нэрээ бичнэ үү.");
    else if (title.length > 120) fail("title", FORM_MSG.tooLong(120));
    if (!draft) for (const [name, message] of REQUIRED) if (!String(values[name]).trim()) fail(name, message);

    const count = values.headcount.trim();
    if (count && !(/^\d{1,3}$/.test(count) && Number(count) >= 1)) fail("headcount", "1–999 хооронд тоо оруулна уу.");

    const kind = values.salaryKind;
    const min = usesMin(kind) ? parseAmount(values.salaryMin) : null;
    const max = usesMax(kind) ? parseAmount(values.salaryMax) : null;
    const wrong = "Цалингаа төгрөгөөр, бүхэл тоогоор оруулна уу.";
    if (Number.isNaN(min)) fail("salaryMin", wrong);
    else if (!draft && usesMin(kind) && min === null) fail("salaryMin", "Доод цалингаа оруулна уу.");
    if (Number.isNaN(max)) fail("salaryMax", wrong);
    else if (!draft && usesMax(kind) && max === null) fail("salaryMax", "Дээд цалингаа оруулна уу.");
    if (min && max && min > max) fail("salaryMax", "Дээд цалин доод цалингаас бага байна.");

    for (const name of ["duties", "requirements"] as const) {
      const lines = splitLines(values[name]);
      if (lines.length > 20) fail(name, "20 мөрөөс ихгүй бичнэ үү.");
      else if (lines.some((line) => line.length > 300)) fail(name, "Нэг мөрөнд 300 тэмдэгтээс ихгүй бичнэ үү.");
    }
    if (!draft && !values.termsAccepted) fail("termsAccepted", FORM_MSG.consent);
  };
}

export const jobSchema = base.superRefine(rules(false));
export const jobDraftSchema = base.superRefine(rules(true));

/** Маягтад байхгүй ч зард байдаг талбарууд. Засах, хуулбарлахад устгахгүйн тулд хэвээр буцааж илгээнэ. */
export type JobExtras = Pick<
  JobDraftInput,
  "experienceId" | "productIds" | "serviceArea" | "workHours" | "bonus" | "allowanceIds" | "benefitIds"
>;

/** «Өдрийн ажил» бол өдрийн, бусад үед сарын цалин. */
export function salaryPeriod(scheduleId: string): Salary["period"] {
  return scheduleId === "daily" ? "day" : "month";
}

/** Урьдчилан харах картад ч хэрэглэнэ: буруу, хоосон дүн null. */
export function toSalary(values: Pick<JobValues, "salaryKind" | "salaryMin" | "salaryMax" | "scheduleId">): Salary {
  const { salaryKind: kind, scheduleId } = values;
  return {
    min: (usesMin(kind) && parseAmount(values.salaryMin)) || null,
    max: (usesMax(kind) && parseAmount(values.salaryMax)) || null,
    negotiable: kind === "negotiable",
    period: salaryPeriod(scheduleId),
  };
}

export function toJobBody(values: JobValues, extras: JobExtras = {}): JobInput {
  const v = jobSchema.parse(values);
  return {
    ...extras,
    draft: false,
    title: v.title.trim(),
    professionId: v.professionId,
    levelId: v.levelId,
    headcount: Number(v.headcount),
    locationId: v.locationId,
    startTimingId: v.startTimingId,
    urgent: v.urgent,
    requiresCar: v.requiresCar,
    salary: toSalary(v),
    scheduleId: v.scheduleId,
    workDaysId: v.workDaysId,
    workModeId: v.workModeId,
    salesChannelId: v.salesChannelId || null,
    duties: splitLines(v.duties),
    requirements: splitLines(v.requirements),
    termsAccepted: v.termsAccepted,
  };
}

export function toJobDraftBody(values: JobValues, extras: JobExtras = {}): JobDraftInput {
  const v = jobDraftSchema.parse(values);
  const salary = toSalary(v);
  return {
    ...extras,
    draft: true,
    title: v.title.trim(),
    professionId: v.professionId || null,
    levelId: v.levelId || null,
    headcount: v.headcount.trim() ? Number(v.headcount) : null,
    locationId: v.locationId || null,
    startTimingId: v.startTimingId || null,
    urgent: v.urgent,
    requiresCar: v.requiresCar,
    salary: salary.negotiable || salary.min || salary.max ? salary : null,
    scheduleId: v.scheduleId || null,
    workDaysId: v.workDaysId || null,
    workModeId: v.workModeId || null,
    salesChannelId: v.salesChannelId || null,
    duties: splitLines(v.duties),
    requirements: splitLines(v.requirements),
    termsAccepted: v.termsAccepted,
  };
}

function salaryValues(salary: Salary | null | undefined): Pick<JobValues, "salaryKind" | "salaryMin" | "salaryMax"> {
  const min = salary?.min ? formatTugrik(salary.min) : "";
  const max = salary?.max ? formatTugrik(salary.max) : "";
  const salaryKind = salary?.negotiable ? "negotiable" : min && !max ? "min" : max && !min ? "max" : "range";
  return { salaryKind, salaryMin: min, salaryMax: max };
}

/** Хадгалсан зар, ноорог → маягт. Нөхцөлийг илгээх бүрд дахин зөвшөөрнө. */
export function fromEmployerJob(job: EmployerJobDetail | EmployerJobDraft): { values: JobValues; extras: JobExtras } {
  if (job.status === "draft") {
    // Гэрээ: `form` нь `draft`-гүй JobDraftInput (схемд нээлттэй объект гэж бичигдсэн).
    const form = (job as EmployerJobDraft).form as Partial<JobDraftInput>;
    return {
      values: {
        ...JOB_DEFAULTS,
        ...salaryValues(form.salary),
        title: job.title,
        professionId: form.professionId ?? "",
        levelId: form.levelId ?? "",
        headcount: form.headcount ? String(form.headcount) : "",
        locationId: form.locationId ?? "",
        startTimingId: form.startTimingId ?? "",
        urgent: form.urgent ?? false,
        requiresCar: form.requiresCar ?? false,
        scheduleId: form.scheduleId ?? "",
        workDaysId: form.workDaysId ?? "",
        workModeId: form.workModeId ?? "",
        salesChannelId: form.salesChannelId ?? "",
        duties: (form.duties ?? []).join("\n"),
        requirements: (form.requirements ?? []).join("\n"),
      },
      extras: {
        experienceId: form.experienceId ?? null,
        productIds: form.productIds ?? [],
        serviceArea: form.serviceArea ?? null,
        workHours: form.workHours ?? null,
        bonus: form.bonus ?? null,
        allowanceIds: form.allowanceIds ?? [],
        benefitIds: form.benefitIds ?? [],
      },
    };
  }
  const detail = job as EmployerJobDetail;
  const ids = (items: { id: string }[]) => items.map((item) => item.id);
  return {
    values: {
      ...salaryValues(detail.salary),
      title: detail.title,
      professionId: detail.profession.id,
      levelId: detail.level.id,
      headcount: String(detail.headcount),
      locationId: detail.location.id,
      startTimingId: detail.startTiming.id,
      urgent: detail.urgent,
      requiresCar: detail.requiresCar,
      scheduleId: detail.schedule.id,
      workDaysId: detail.workDays.id,
      workModeId: detail.workMode.id,
      salesChannelId: detail.salesChannel?.id ?? "",
      duties: detail.duties.join("\n"),
      requirements: detail.requirements.join("\n"),
      termsAccepted: false,
    },
    extras: {
      experienceId: detail.experience?.id ?? null,
      productIds: ids(detail.products),
      serviceArea: detail.serviceArea,
      workHours: detail.workHours,
      bonus: detail.bonus,
      allowanceIds: ids(detail.allowances),
      benefitIds: ids(detail.benefits),
    },
  };
}
