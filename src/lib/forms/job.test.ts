// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { EmployerJobDetail, EmployerJobDraft } from "@/lib/api/schema";
import {
  formatAmountInput,
  fromEmployerJob,
  JOB_DEFAULTS,
  jobDraftSchema,
  jobSchema,
  parseAmount,
  toJobBody,
  toJobDraftBody,
  type JobValues,
} from "./job";

const VALID: JobValues = {
  ...JOB_DEFAULTS,
  title: " Мерчиндайзер ",
  professionId: "merchandiser",
  levelId: "staff",
  headcount: "2",
  locationId: "bayanzurkh",
  startTimingId: "urgent",
  salaryMin: "2,500,000",
  salaryMax: "3,500,000",
  scheduleId: "full-time",
  workDaysId: "d5",
  workModeId: "field",
  duties: "Лангуу өрөх\n\n  Тайлагнах  ",
  termsAccepted: true,
};

const errors = (values: JobValues, schema = jobSchema) => {
  const result = schema.safeParse(values);
  return Object.fromEntries(result.success ? [] : result.error.issues.map((issue) => [issue.path[0], issue.message]));
};

describe("jobSchema", () => {
  it("бүрэн бөглөсөн маягт API-ийн бие болно", () => {
    expect(errors(VALID)).toEqual({});
    expect(toJobBody(VALID)).toMatchObject({
      draft: false,
      title: "Мерчиндайзер",
      headcount: 2,
      salary: { min: 2_500_000, max: 3_500_000, negotiable: false, period: "month" },
      salesChannelId: null,
      duties: ["Лангуу өрөх", "Тайлагнах"],
      requirements: [],
    });
  });

  it("хоосон маягтын заавал талбар бүр алдаатай", () => {
    expect(Object.keys(errors(JOB_DEFAULTS)).sort()).toEqual(
      ["title", "professionId", "levelId", "headcount", "locationId", "startTimingId", "scheduleId", "workDaysId", "workModeId", "duties", "salaryMin", "salaryMax", "termsAccepted"].sort(),
    );
  });

  it("доод цалин дээдээс их байж болохгүй, тэнцүү байж болно", () => {
    expect(errors({ ...VALID, salaryMin: "4,000,000" })).toEqual({ salaryMax: "Дээд цалин доод цалингаас бага байна." });
    expect(errors({ ...VALID, salaryMin: "3,500,000" })).toEqual({});
  });

  it("цалингийн хэлбэрт хамаарахгүй талбарыг шалгахгүй, илгээхгүй", () => {
    expect(errors({ ...VALID, salaryKind: "min", salaryMax: "алдаа" })).toEqual({});
    expect(toJobBody({ ...VALID, salaryKind: "min" }).salary).toMatchObject({ min: 2_500_000, max: null });
    expect(toJobBody({ ...VALID, salaryKind: "max" }).salary).toMatchObject({ min: null, max: 3_500_000 });
    expect(toJobBody({ ...VALID, salaryKind: "negotiable", salaryMin: "", salaryMax: "" }).salary).toEqual({
      min: null,
      max: null,
      negotiable: true,
      period: "month",
    });
    expect(errors({ ...VALID, salaryKind: "max", salaryMax: "" })).toEqual({ salaryMax: "Дээд цалингаа оруулна уу." });
  });

  it("өдрийн ажил бол цалин өдрөөр", () => {
    expect(toJobBody({ ...VALID, scheduleId: "daily" }).salary.period).toBe("day");
  });

  it("авах хүний тоо, мөрийн хязгаар", () => {
    expect(errors({ ...VALID, headcount: "0" })).toHaveProperty("headcount");
    expect(errors({ ...VALID, headcount: "2.5" })).toHaveProperty("headcount");
    expect(errors({ ...VALID, duties: Array(21).fill("Үүрэг").join("\n") })).toHaveProperty("duties");
    expect(errors({ ...VALID, requirements: "а".repeat(301) })).toHaveProperty("requirements");
  });
});

describe("jobDraftSchema", () => {
  it("зөвхөн нэр заавал", () => {
    expect(errors(JOB_DEFAULTS, jobDraftSchema)).toEqual({ title: "Албан тушаалын нэрээ бичнэ үү." });
    expect(toJobDraftBody({ ...JOB_DEFAULTS, title: "Кассчин" })).toMatchObject({
      draft: true,
      title: "Кассчин",
      professionId: null,
      headcount: null,
      salary: null,
      duties: [],
    });
  });

  it("бөглөсөн талбар нь дүрмээр шалгагдана", () => {
    const wrong = { ...JOB_DEFAULTS, title: "Кассчин", headcount: "олон", salaryMin: "3", salaryMax: "2" };
    expect(Object.keys(errors(wrong, jobDraftSchema)).sort()).toEqual(["headcount", "salaryMax"]);
  });
});

describe("fromEmployerJob", () => {
  it("ноорог буцаад ижил маягт болно", () => {
    const { draft: _draft, title, ...form } = toJobDraftBody({ ...VALID, termsAccepted: false }, { bonus: "Сар бүр" });
    const job = { id: "1", status: "draft", title, form, createdAt: "", updatedAt: "" } as EmployerJobDraft;
    const { values, extras } = fromEmployerJob(job);
    expect(values).toEqual({ ...VALID, title: "Мерчиндайзер", duties: "Лангуу өрөх\nТайлагнах", termsAccepted: false });
    expect(extras.bonus).toBe("Сар бүр");
  });

  it("маягтад байхгүй талбарыг засахад хэвээр илгээнэ", () => {
    const item = (id: string) => ({ id, label: id });
    const detail = {
      status: "open",
      title: "Кассчин",
      profession: item("cashier"),
      level: item("staff"),
      headcount: 1,
      location: item("bayanzurkh"),
      startTiming: item("urgent"),
      urgent: true,
      requiresCar: false,
      salary: { min: null, max: null, negotiable: true, period: "month" },
      schedule: item("full-time"),
      workDays: item("d5"),
      workMode: item("office"),
      salesChannel: null,
      duties: ["Тооцоо хийх"],
      requirements: [],
      experience: item("y1-3"),
      products: [item("drinks")],
      serviceArea: "Баянзүрх",
      workHours: "09:00–18:00",
      bonus: null,
      allowances: [item("phone")],
      benefits: [item("training")],
    } as unknown as EmployerJobDetail;
    const { values, extras } = fromEmployerJob(detail);
    expect(values).toMatchObject({ salaryKind: "negotiable", headcount: "1", termsAccepted: false });
    expect(toJobBody({ ...values, termsAccepted: true }, extras)).toMatchObject({
      experienceId: "y1-3",
      productIds: ["drinks"],
      serviceArea: "Баянзүрх",
      workHours: "09:00–18:00",
      allowanceIds: ["phone"],
      benefitIds: ["training"],
    });
  });
});

describe("дүн", () => {
  it("тусгаарлагчтай, ₮-тэй бичвэрийг уншина", () => {
    expect(parseAmount("2 500 000₮")).toBe(2_500_000);
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("2.5 сая")).toBeNaN();
    expect(formatAmountInput("2500000")).toBe("2,500,000");
    expect(formatAmountInput("2.5 сая")).toBe("2.5 сая");
  });
});
