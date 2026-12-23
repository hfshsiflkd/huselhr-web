/** Ажил олгогчийн endpoint: бүртгэл, байгууллага, зар, өргөдөл, горилогчийн сан, статистик, мессеж. */
import type { EmployerApplicationPage, EmployerJob, EmployerJobPage, EmployerJobStatus, EmployerStats, Salary } from "@/lib/api/schema";
import { uploadLimits } from "@/config/uploads";
import { nextId, nextJobId, toUbIso, type MockCompany, type MockDb, type MockJob, type MockJobDraft, type MockOffer, type MockThread, type MockUser } from "../db";
import { download, mockPdf, readUpload, toCsv } from "../files";
import { assertNoFieldErrors, conflict, forbidden, json, noContent, notFound, pageParams, paginate, queryEnum, requireUser, type MockContext } from "../http";
import { asObject, FormCheck, MSG } from "../validate";
import {
  companyById,
  jobById,
  toCandidateCard,
  toCandidateDetail,
  toEmployerApplication,
  toEmployerDraftRow,
  toEmployerJob,
  toEmployerJobDetail,
  toEmployerJobDraft,
  toEmployerOrg,
  toOffer,
  unreadMessages,
} from "../views";
import { notify } from "./seeker";
import type { MockRoutes } from "./types";

const DAY_MS = 86_400_000;
const JOB_ACTIVE_DAYS = 30;
const STATS_DAYS = 14;
const HIGH_PAY_MONTHLY = 3_000_000;
const EXPERIENCE_ORDER = ["none", "lt1", "1-3", "3-5", "gt5"];
const JOB_STATUSES = ["open", "closed", "paused", "pending", "rejected", "draft"] as const;
const APPLICATION_STATUSES = ["new", "seen", "interview", "selected", "rejected", "withdrawn"] as const;
const STATUS_LABELS = { new: "Шинэ", seen: "Үзсэн", interview: "Ярилцлага", selected: "Сонгосон", rejected: "Татгалзсан", withdrawn: "Горилогч буцаасан" };

const iso = (ms: number) => toUbIso(ms);

function employer(ctx: MockContext): { user: MockUser; company: MockCompany } {
  const user = requireUser(ctx, "employer");
  if (!user.companyId) throw forbidden();
  return { user, company: companyById(ctx.db, user.companyId) };
}

function ownJob(ctx: MockContext, company: MockCompany): MockJob {
  const job = jobById(ctx.db, ctx.params.id);
  if (!job) throw notFound("Зар олдсонгүй.");
  if (job.companyId !== company.id) throw forbidden("Энэ зар танай байгууллагынх биш.");
  return job;
}

function ownDraft(ctx: MockContext, company: MockCompany): MockJobDraft | undefined {
  const draft = ctx.db.jobDrafts.find((entry) => entry.id === ctx.params.id);
  if (draft && draft.companyId !== company.id) throw forbidden("Энэ зар танай байгууллагынх биш.");
  return draft;
}

function requirePool(company: MockCompany): void {
  if (!company.poolAccess.active) throw forbidden("Горилогчийн санг үзэх эрх идэвхгүй байна.");
}

// ---------- Зарын маягт ----------

function readSalary(form: FormCheck, scheduleId: string | null): Salary | null {
  const raw = form.body.salary;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    form.error("salary", "Цалингаа оруулна уу.");
    return null;
  }
  const s = raw as Record<string, unknown>;
  const negotiable = s.negotiable === true;
  const money = (value: unknown) => (value === null || value === undefined ? null : typeof value === "number" && Number.isInteger(value) && value > 0 ? value : NaN);
  const min = money(s.min);
  const max = money(s.max);
  const period = s.period === "day" ? "day" : s.period === "month" ? "month" : null;
  if (!period) form.error("salary", "Цалингийн хугацаа буруу байна.");
  else if (period === "day" && scheduleId !== "daily") form.error("salary", "Өдрийн цалин зөвхөн өдрийн ажилд хэрэглэнэ.");
  if (Number.isNaN(min) || Number.isNaN(max)) form.error("salary", "Цалингийн дүнг төгрөгөөр, бүхэл тоогоор оруулна уу.");
  else if (!negotiable && min === null && max === null) form.error("salary", "Цалингийн доод эсвэл дээд хэмжээг оруулна уу.");
  else if (min !== null && max !== null && min > max) form.error("salary", "Доод цалин дээд цалингаас их байна.");
  return { min: negotiable ? null : min, max: negotiable ? null : max, negotiable, period: period ?? "month" };
}

type JobFields = Pick<
  MockJob,
  | "title" | "profession" | "level" | "headcount" | "location" | "startTiming" | "urgent" | "requiresCar" | "salary" | "schedule" | "workDays"
  | "workMode" | "salesChannel" | "duties" | "requirements" | "experience" | "products" | "serviceArea" | "workHours" | "bonus" | "allowances" | "benefits"
>;

function readJobInput(db: MockDb, body: unknown): JobFields {
  const tx = db.taxonomies;
  const form = new FormCheck(asObject(body));
  const title = form.text("title", { required: "Албан тушаалын нэрээ бичнэ үү.", max: 120 });
  const profession = form.tax("professionId", tx.professions, "Мэргэжлээ сонгоно уу.");
  const level = form.tax("levelId", tx.levels, "Түвшнээ сонгоно уу.");
  const headcount = form.int("headcount", { required: "Авах хүний тоогоо оруулна уу.", min: 1, max: 999, message: "1–999 хооронд тоо оруулна уу." });
  const location = form.tax("locationId", tx.locations, "Ажлын байршлаа сонгоно уу.");
  const startTiming = form.tax("startTimingId", tx.startTimings, "Ажилд орох хугацаагаа сонгоно уу.");
  if (typeof form.body.urgent !== "boolean") form.error("urgent", MSG.choose);
  if (typeof form.body.requiresCar !== "boolean") form.error("requiresCar", MSG.choose);
  const schedule = form.tax("scheduleId", tx.schedules, "Ажлын цагаа сонгоно уу.");
  const salary = readSalary(form, schedule?.id ?? null);
  const workDays = form.tax("workDaysId", tx.workDays, "Ажлын өдрөө сонгоно уу.");
  const workMode = form.tax("workModeId", tx.workModes, "Ажлын хэлбэрээ сонгоно уу.");
  const salesChannel = form.tax("salesChannelId", tx.salesChannels, false);
  const duties = form.stringList("duties", { required: "Гүйцэтгэх үүргийг бичнэ үү.", maxItems: 20, maxLength: 300 });
  const requirements = form.stringList("requirements", { maxItems: 20, maxLength: 300 });
  const experience = form.tax("experienceId", tx.experience, false);
  const products = form.taxList("productIds", tx.productCategories);
  const serviceArea = form.text("serviceArea", { max: 200 });
  const workHours = form.text("workHours", { max: 100 });
  const bonus = form.text("bonus", { max: 200 });
  const allowances = form.taxList("allowanceIds", tx.allowances);
  const benefits = form.taxList("benefitIds", tx.benefits);
  form.bool("termsAccepted", { mustBeTrue: MSG.consent });
  form.done();
  return {
    title: title!,
    profession: profession!,
    level: level!,
    headcount: headcount!,
    location: location!,
    startTiming: startTiming!,
    urgent: form.body.urgent === true,
    requiresCar: form.body.requiresCar === true,
    salary: salary!,
    schedule: schedule!,
    workDays: workDays!,
    workMode: workMode!,
    salesChannel,
    duties,
    requirements,
    experience,
    products,
    serviceArea,
    workHours,
    bonus,
    allowances,
    benefits,
  };
}

/** «Ноорог хадгалах»: зөвхөн нэр заавал, бөглөсөн талбарыг JobInput-ийн дүрмээр шалгана. */
function readDraftInput(db: MockDb, body: Record<string, unknown>): { title: string; form: Record<string, unknown> } {
  const tx = db.taxonomies;
  const form = new FormCheck(body);
  const title = form.text("title", { required: "Албан тушаалын нэрээ бичнэ үү.", max: 120 });
  form.tax("professionId", tx.professions, false);
  form.tax("levelId", tx.levels, false);
  if (form.has("headcount")) form.int("headcount", { min: 1, max: 999, message: "1–999 хооронд тоо оруулна уу." });
  form.tax("locationId", tx.locations, false);
  form.tax("startTimingId", tx.startTimings, false);
  const schedule = form.tax("scheduleId", tx.schedules, false);
  if (body.salary !== undefined && body.salary !== null) readSalary(form, schedule?.id ?? null);
  form.tax("workDaysId", tx.workDays, false);
  form.tax("workModeId", tx.workModes, false);
  form.tax("salesChannelId", tx.salesChannels, false);
  form.stringList("duties", { maxItems: 20, maxLength: 300 });
  form.stringList("requirements", { maxItems: 20, maxLength: 300 });
  form.tax("experienceId", tx.experience, false);
  form.taxList("productIds", tx.productCategories);
  form.text("serviceArea", { max: 200 });
  form.text("workHours", { max: 100 });
  form.text("bonus", { max: 200 });
  form.taxList("allowanceIds", tx.allowances);
  form.taxList("benefitIds", tx.benefits);
  form.done();
  const { draft: _draft, ...rest } = body;
  return { title: title!, form: rest };
}

function createPendingJob(ctx: MockContext, company: MockCompany, fields: JobFields, id: string, createdAt: string): MockJob {
  const { db, now } = ctx;
  const slug = `zar-${id}`;
  const job: MockJob = {
    id,
    slug,
    companyId: company.id,
    ...fields,
    ...derived(fields, slug),
    isNew: false,
    status: "pending",
    closeReason: null,
    postedAt: null,
    expiresAt: null,
    orderCode: "ЗХ-[КОД]",
    viewCount: 0,
    rejectReason: null,
    resubmittable: null,
    createdAt,
  };
  db.jobs.push(job);
  notify(db, db.users.filter((u) => u.role === "admin").map((u) => u.id), "job_published", "Шинэ зар хянуулахаар ирлээ.", "/admin/ads", now);
  return job;
}

function derived(fields: JobFields, slug: string): Pick<MockJob, "tags" | "quick"> {
  const tags = [fields.salesChannel?.label, fields.experience?.id === "none" ? "Туршлага шаардахгүй" : null, fields.requiresCar ? "Автомашинтай" : null]
    .filter((label): label is string => Boolean(label))
    .map((label, i) => ({ id: `${slug}-tag-${i + 1}`, label }));
  const monthlyMax = fields.salary.period === "day" ? (fields.salary.max ?? fields.salary.min ?? 0) * 22 : (fields.salary.max ?? fields.salary.min ?? 0);
  const quick = [
    monthlyMax >= HIGH_PAY_MONTHLY ? "high-pay" : null,
    fields.urgent ? "urgent" : null,
    fields.experience?.id === "none" ? "no-experience" : null,
    fields.requiresCar ? null : "no-car",
    fields.level.id.includes("management") ? "management" : null,
  ].filter((id): id is string => Boolean(id));
  return { tags, quick };
}

// ---------- Статистик ----------

function statsFor(db: MockDb, company: MockCompany, now: number, jobId: string | null): EmployerStats {
  const record = db.employerStats.find((s) => s.companyId === company.id);
  const companyJobs = db.jobs.filter((job) => job.companyId === company.id);
  const openJobs = companyJobs.filter((job) => job.status === "open");
  const scope = jobId ? companyJobs.filter((job) => job.id === jobId) : openJobs;
  const jobIds = new Set(companyJobs.map((job) => job.id));
  const applications = db.applications.filter((a) => jobIds.has(a.jobId) && a.status !== "withdrawn");
  const scopedApps = applications.filter((a) => scope.some((job) => job.id === a.jobId));
  const views = scope.reduce((sum, job) => sum + job.viewCount, 0);
  const allOpenViews = openJobs.reduce((sum, job) => sum + job.viewCount, 0) || 1;
  const share = jobId ? views / allOpenViews : 1;
  const today = toUbIso(now).slice(0, 10);
  const dailyViews = record
    ? record.dailyViews.map((d) => ({ date: d.date, views: Math.round(d.views * share) }))
    : Array.from({ length: STATS_DAYS }, (_, i) => ({ date: toUbIso(now - (STATS_DAYS - 1 - i) * DAY_MS).slice(0, 10), views: 0 }));
  if (dailyViews.at(-1)?.date !== today) dailyViews[dailyViews.length - 1] = { date: today, views: dailyViews.at(-1)?.views ?? 0 };
  const hireJob = record?.hireCheckJobId ? jobById(db, record.hireCheckJobId) : undefined;
  return {
    periodDays: STATS_DAYS,
    summary: {
      activeJobs: openJobs.length,
      applicationsTotal: applications.length,
      applicationsNew: applications.filter((a) => a.status === "new").length,
      jobViews: views,
    },
    totals: { views, applications: scopedApps.length, avgResponseDays: record?.avgResponseDays ?? null },
    dailyViews,
    byJob: scope.map((job) => ({
      jobId: job.id,
      title: job.title,
      views: job.viewCount,
      applications: applications.filter((a) => a.jobId === job.id).length,
      expiresAt: job.expiresAt,
    })),
    hireCheck: hireJob && hireJob.status === "open" ? { jobId: hireJob.id, jobTitle: hireJob.title, daysActive: record!.hireCheckDaysActive } : null,
  };
}

function threadFor(db: MockDb, company: MockCompany): MockThread {
  let thread = db.threads.find((t) => t.companyId === company.id);
  if (!thread) {
    thread = { id: nextId(db, "thread"), companyId: company.id, seekerUserId: null, subject: "Зуучлалын ажилтантай харилцах", status: "answered", messages: [] };
    db.threads.push(thread);
  }
  return thread;
}

export const employerRoutes: MockRoutes = {
  "POST /employers": async (ctx) => {
    const { db, now } = ctx;
    const form = new FormCheck(asObject(await ctx.body()));
    const name = form.text("name", { required: "Байгууллагын нэрээ бичнэ үү.", max: 120 });
    const registerNumber = form.pattern("registerNumber", /^[0-9]{7}$/, MSG.orgRegister);
    const industry = form.tax("industryId", db.taxonomies.industries, "Үйл ажиллагааны чиглэлээ сонгоно уу.");
    const contactName = form.text("contactName", { required: "Холбоо барих хүний нэрийг бичнэ үү.", max: 100 });
    const contactPosition = form.text("contactPosition", { required: "Албан тушаалаа бичнэ үү.", max: 100 });
    const phone = form.phone("phone");
    const email = form.email("email");
    form.bool("contractAccepted", { mustBeTrue: MSG.consent });
    form.done();
    if (db.companies.some((c) => c.registerNumber === registerNumber)) throw conflict("Энэ регистрийн дугаартай байгууллага бүртгэлтэй байна.");
    const id = nextId(db, "company");
    const company: MockCompany = {
      id,
      slug: `baiguullaga-${id}`,
      name: name!,
      registerNumber: registerNumber!,
      logoUrl: null,
      industry: industry!,
      employeeCount: null,
      location: null,
      sector: null,
      description: null,
      address: null,
      website: null,
      avgResponseDays: null,
      supporterSince: null,
      featuredRank: null,
      verificationStatus: "pending",
      contactName: contactName!,
      contactPosition: contactPosition!,
      phone: phone!,
      email: email!,
      marketingConsent: form.body.marketingConsent === true,
      contract: { contractCode: "АОХЗГ-1.0", acceptedAt: iso(now), acceptedBy: contactName! },
      poolAccess: { active: false, until: null },
      billing: { invoiceEmail: email!, freePeriod: true },
      createdAt: iso(now),
      checklist: { registryMatch: false, phoneConfirmed: false, hiringNeedConfirmed: false },
      note: null,
      rejectReason: null,
      waitingSince: iso(now),
    };
    db.companies.push(company);
    notify(db, db.users.filter((u) => u.role === "admin").map((u) => u.id), "org_verified", "Шинэ байгууллага бүртгүүллээ.", "/admin/orgs", now);
    return json(toEmployerOrg(company), 201);
  },

  "GET /employer/org": (ctx) => json(toEmployerOrg(employer(ctx).company)),

  "PUT /employer/org": async (ctx) => {
    const { company } = employer(ctx);
    const tx = ctx.db.taxonomies;
    const form = new FormCheck(asObject(await ctx.body()));
    const industry = form.tax("industryId", tx.industries, "Үйл ажиллагааны чиглэлээ сонгоно уу.");
    const employeeCount = form.tax("employeeCountId", tx.employeeCounts, "Ажилтны тоогоо сонгоно уу.");
    const description = form.text("description", { max: 1000 });
    const logoUrl = form.text("logoUrl");
    if (logoUrl && !/^(https:\/\/|data:image\/)/.test(logoUrl)) form.error("logoUrl", "Логоны файл буруу байна. Дахин хавсаргана уу.");
    const contactName = form.text("contactName", { required: "Холбоо барих хүний нэрийг бичнэ үү.", max: 100 });
    const contactPosition = form.text("contactPosition", { required: "Албан тушаалаа бичнэ үү.", max: 100 });
    const phone = form.phone("phone");
    const email = form.email("email");
    form.done();
    Object.assign(company, { industry, employeeCount, description, contactName, contactPosition, phone, email });
    if (form.body.logoUrl !== undefined) company.logoUrl = logoUrl;
    return json(toEmployerOrg(company));
  },

  "POST /employer/org/logo": async (ctx) => {
    const { company } = employer(ctx);
    const { file, format } = await readUpload(ctx, "logo");
    const mime = uploadLimits.logo.mimeTypes[uploadLimits.logo.formats.findIndex((f) => f === format)];
    company.logoUrl = `data:${mime};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`;
    return json({ logoUrl: company.logoUrl }, 201);
  },

  "GET /employer/org/contract": (ctx) => {
    const { company } = employer(ctx);
    return download(mockPdf(`HUSEL HR mock contract, accepted ${company.contract.acceptedAt.slice(0, 10)}`), "application/pdf", "geree.pdf");
  },

  "GET /employer/jobs": (ctx) => {
    const { company } = employer(ctx);
    const fields: Record<string, string> = {};
    const status = queryEnum(ctx.query, "status", JOB_STATUSES, fields);
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const rows: EmployerJob[] = ctx.empty
      ? []
      : [
          ...ctx.db.jobs.filter((job) => job.companyId === company.id).map((job) => toEmployerJob(ctx.db, job)),
          ...ctx.db.jobDrafts.filter((draft) => draft.companyId === company.id).map((draft) => toEmployerDraftRow(ctx.db, draft)),
        ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const count = (s: EmployerJobStatus) => rows.filter((row) => row.status === s).length;
    const body: EmployerJobPage = {
      ...paginate(status ? rows.filter((row) => row.status === status) : rows, paging),
      counts: {
        all: rows.length,
        draft: count("draft"),
        open: count("open"),
        pending: count("pending"),
        paused: count("paused"),
        closed: count("closed"),
        rejected: count("rejected"),
      },
    };
    return json(body);
  },

  "POST /employer/jobs": async (ctx) => {
    const { company } = employer(ctx);
    const { db, now } = ctx;
    const body = asObject(await ctx.body());
    const id = nextJobId(db);
    if (body.draft === true) {
      const { title, form } = readDraftInput(db, body);
      const draft: MockJobDraft = { id, companyId: company.id, title, form, createdAt: iso(now), updatedAt: iso(now) };
      db.jobDrafts.push(draft);
      return json(toEmployerJobDraft(draft), 201);
    }
    const job = createPendingJob(ctx, company, readJobInput(db, body), id, iso(now));
    return json(toEmployerJobDetail(db, job), 201);
  },

  "GET /employer/jobs/{id}": (ctx) => {
    const { company } = employer(ctx);
    const draft = ownDraft(ctx, company);
    return json(draft ? toEmployerJobDraft(draft) : toEmployerJobDetail(ctx.db, ownJob(ctx, company)));
  },

  "PUT /employer/jobs/{id}": async (ctx) => {
    const { company } = employer(ctx);
    const { db, now } = ctx;
    const body = asObject(await ctx.body());
    const draft = ownDraft(ctx, company);
    if (draft) {
      if (body.draft === true) {
        Object.assign(draft, readDraftInput(db, body), { updatedAt: iso(now) });
        return json(toEmployerJobDraft(draft));
      }
      const job = createPendingJob(ctx, company, readJobInput(db, body), draft.id, draft.createdAt);
      db.jobDrafts.splice(db.jobDrafts.indexOf(draft), 1);
      return json(toEmployerJobDetail(db, job));
    }
    const job = ownJob(ctx, company);
    if (body.draft === true) throw conflict("Илгээсэн зарыг ноорог болгох боломжгүй.");
    const fields = readJobInput(db, body);
    if (job.status === "closed") throw conflict("Хаагдсан зарыг засах боломжгүй.");
    if (job.status === "rejected" && job.resubmittable === false) throw conflict("Энэ зарыг дахин илгээх боломжгүй.");
    Object.assign(job, fields, derived(fields, job.slug));
    if (job.status === "rejected" || job.status === "open") {
      job.status = "pending";
      job.rejectReason = null;
    }
    return json(toEmployerJobDetail(ctx.db, job));
  },

  "DELETE /employer/jobs/{id}": (ctx) => {
    const { company } = employer(ctx);
    const draft = ownDraft(ctx, company);
    if (!draft) {
      ownJob(ctx, company);
      throw conflict("Илгээсэн зарыг устгах боломжгүй. Оронд нь хаана уу.");
    }
    ctx.db.jobDrafts.splice(ctx.db.jobDrafts.indexOf(draft), 1);
    return noContent();
  },

  "PATCH /employer/jobs/{id}/status": async (ctx) => {
    const { company } = employer(ctx);
    if (ownDraft(ctx, company)) throw conflict("Ноорог зарыг эхлээд илгээнэ үү.");
    const job = ownJob(ctx, company);
    const { now } = ctx;
    const form = new FormCheck(asObject(await ctx.body()));
    const action = form.oneOf("action", ["pause", "resume", "close", "extend"] as const);
    const closeReason = form.oneOf("closeReason", ["hired", "manual"] as const, false);
    form.done();
    const invalid = () => conflict("Энэ төлөвт энэ үйлдлийг хийх боломжгүй.");
    if (action === "pause") {
      if (job.status !== "open") throw invalid();
      job.status = "paused";
    } else if (action === "resume") {
      if (job.status !== "paused") throw invalid();
      job.status = "open";
    } else if (action === "close") {
      if (job.status !== "open" && job.status !== "paused") throw invalid();
      job.status = "closed";
      job.closeReason = closeReason ?? "manual";
    } else {
      const expired = job.status === "closed" && job.closeReason === "expired";
      if (job.status !== "open" && !expired) throw invalid();
      const from = job.expiresAt && !expired ? Math.max(now, Date.parse(job.expiresAt)) : now;
      job.expiresAt = iso(from + JOB_ACTIVE_DAYS * DAY_MS);
      job.status = "open";
      job.closeReason = null;
      // «Ажилтнаа авсан уу?»-д «Аваагүй» гэж хариулсан: дараагийн 30 хоног хүртэл дахин асуухгүй.
      for (const stats of ctx.db.employerStats) if (stats.hireCheckJobId === job.id) stats.hireCheckJobId = null;
    }
    return json(toEmployerJob(ctx.db, job));
  },

  "GET /employer/applications": (ctx) => {
    const { company } = employer(ctx);
    const { db } = ctx;
    const fields: Record<string, string> = {};
    const jobId = ctx.query.get("jobId") || null;
    const companyJobs = db.jobs.filter((job) => job.companyId === company.id);
    if (jobId && !companyJobs.some((job) => job.id === jobId)) fields.jobId = "Танай байгууллагын зараас сонгоно уу.";
    const status = queryEnum(ctx.query, "status", APPLICATION_STATUSES, fields);
    const sort = queryEnum(ctx.query, "sort", ["match", "newest"] as const, fields) ?? "match";
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const companyApps = ctx.empty ? [] : db.applications.filter((a) => companyJobs.some((job) => job.id === a.jobId));
    const byJob = jobId ? companyApps.filter((a) => a.jobId === jobId) : companyApps;
    const list = (status ? byJob.filter((a) => a.status === status) : byJob).sort((a, b) =>
      sort === "match" ? (b.matchScore ?? -1) - (a.matchScore ?? -1) || b.appliedAt.localeCompare(a.appliedAt) : b.appliedAt.localeCompare(a.appliedAt),
    );
    const count = (s: (typeof APPLICATION_STATUSES)[number]) => byJob.filter((a) => a.status === s).length;
    const page = paginate(list, paging);
    const body: EmployerApplicationPage = {
      ...page,
      items: page.items.map((a) => toEmployerApplication(db, a, company.id)),
      counts: {
        all: byJob.length,
        new: count("new"),
        seen: count("seen"),
        interview: count("interview"),
        selected: count("selected"),
        rejected: count("rejected"),
        withdrawn: count("withdrawn"),
      },
      jobs: companyJobs
        .map((job) => ({ id: job.id, title: job.title, count: companyApps.filter((a) => a.jobId === job.id).length }))
        .filter((job) => job.count > 0),
    };
    return json(body);
  },

  "GET /employer/applications/export": (ctx) => {
    const { company } = employer(ctx);
    const { db } = ctx;
    const fields: Record<string, string> = {};
    const jobId = ctx.query.get("jobId") || null;
    const companyJobs = db.jobs.filter((job) => job.companyId === company.id);
    if (jobId && !companyJobs.some((job) => job.id === jobId)) fields.jobId = "Танай байгууллагын зараас сонгоно уу.";
    const status = queryEnum(ctx.query, "status", APPLICATION_STATUSES, fields);
    assertNoFieldErrors(fields);
    const rows = db.applications
      .filter((a) => companyJobs.some((job) => job.id === a.jobId) && (!jobId || a.jobId === jobId) && (!status || a.status === status))
      .sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1) || b.appliedAt.localeCompare(a.appliedAt))
      .map((a) => {
        const { candidate, job } = toEmployerApplication(db, a, company.id);
        const { name, phone, desiredOccupations, experience, location } = candidate;
        return [job.title, name, phone, desiredOccupations.join(", "), experience.label, location.label, a.matchScore, STATUS_LABELS[a.status], a.appliedAt.slice(0, 10)];
      });
    const header = ["Зар", "Нэр", "Утас", "Мэргэжил", "Туршлага", "Байршил", "Тохирлын оноо", "Шат", "Илгээсэн огноо"];
    return download(toCsv([header, ...rows]), "text/csv; charset=utf-8", "urgudul.csv");
  },

  "PATCH /employer/applications/{id}": async (ctx) => {
    const { company } = employer(ctx);
    const { db, now } = ctx;
    const application = db.applications.find((a) => a.id === ctx.params.id);
    const job = application ? jobById(db, application.jobId) : undefined;
    if (!application || !job) throw notFound("Өргөдөл олдсонгүй.");
    if (job.companyId !== company.id) throw forbidden();
    const form = new FormCheck(asObject(await ctx.body()));
    const status = form.oneOf("status", APPLICATION_STATUSES.filter((s) => s !== "withdrawn"), false);
    const note = form.has("employerNote") ? form.text("employerNote", { max: 1000 }) : undefined;
    let interview = application.interview;
    if (form.body.interview !== undefined) {
      const raw = form.body.interview;
      const sub = new FormCheck(raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {});
      const at = sub.dateTime("at", "Ярилцлагын цагаа оруулна уу.");
      const format = sub.oneOf("format", ["inPerson", "online"] as const, "Ярилцлагын хэлбэрээ сонгоно уу.");
      const address = sub.text("address", { required: format === "inPerson" ? "Ярилцлагын хаягаа бичнэ үү." : false, max: 200 });
      for (const [key, message] of Object.entries(sub.fields)) form.error(`interview.${key}`, message);
      if (at && format) interview = { at, format, address: format === "inPerson" ? address : null };
    }
    if (status === "interview" && !interview) form.error("interview.at", "Ярилцлагын цагаа оруулна уу.");
    form.done();
    if (application.status === "withdrawn") throw conflict("Горилогч өргөдлөө буцаасан.");
    if (note !== undefined) application.employerNote = note;
    application.interview = interview;
    const seekerUser = db.users.find((u) => u.candidateId === application.candidateId);
    if (status && status !== application.status) {
      application.status = status;
      if (status !== "new" && !application.seenAt) application.seenAt = iso(now);
      const texts: Partial<Record<typeof status, [MockDb["notifications"][number]["type"], string]>> = {
        seen: ["application_seen", `${company.name} таны өргөдлийг үзлээ.`],
        interview: ["application_interview", `${company.name} ярилцлагад урьлаа.`],
        selected: ["application_selected", `${company.name} таныг сонголоо.`],
        rejected: ["application_rejected", `${company.name} өөр горилогч сонгосон.`],
      };
      const text = texts[status];
      if (seekerUser && text) notify(db, [seekerUser.id], text[0], text[1], "/me/applications", now);
    }
    return json(toEmployerApplication(db, application, company.id));
  },

  "GET /employer/candidates": (ctx) => {
    const { company } = employer(ctx);
    requirePool(company);
    const { db, query } = ctx;
    const fields: Record<string, string> = {};
    const profileType = queryEnum(query, "profileType", ["quick", "full"] as const, fields);
    const profession = query.get("profession") || null;
    const location = query.get("location") || null;
    const minExperience = queryEnum(query, "minExperience", EXPERIENCE_ORDER, fields);
    const driverLicense = query.get("driverLicense") || null;
    const paging = pageParams(query, fields);
    assertNoFieldErrors(fields);
    const base = (ctx.empty ? [] : db.candidates).filter(
      (c) =>
        c.poolVisible &&
        (!profession || c.professionIds.includes(profession)) &&
        (!location || c.location.id === location) &&
        (!minExperience || EXPERIENCE_ORDER.indexOf(c.experience.id) >= EXPERIENCE_ORDER.indexOf(minExperience)) &&
        (!driverLicense || driverLicense === "any" || c.driverLicense?.id === driverLicense),
    );
    const list = (profileType ? base.filter((c) => c.profileType === profileType) : base).sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1));
    const page = paginate(list, paging);
    return json({
      ...page,
      items: page.items.map(toCandidateCard),
      counts: { full: base.filter((c) => c.profileType === "full").length, quick: base.filter((c) => c.profileType === "quick").length },
      poolAccess: company.poolAccess,
    });
  },

  "GET /employer/candidates/{id}": (ctx) => {
    const { company } = employer(ctx);
    requirePool(company);
    const candidate = ctx.db.candidates.find((c) => c.id === ctx.params.id && c.poolVisible);
    if (!candidate) throw notFound("Горилогч олдсонгүй.");
    return json(toCandidateDetail(ctx.db, candidate, company.id));
  },

  "GET /employer/candidates/{id}/cv": (ctx) => {
    const { company } = employer(ctx);
    const candidate = ctx.db.candidates.find((c) => c.id === ctx.params.id);
    if (!candidate) throw notFound("Горилогч олдсонгүй.");
    const detail = toCandidateDetail(ctx.db, candidate, company.id);
    if (!detail.contactVisible) throw forbidden("Горилогч саналыг зөвшөөрсний дараа CV харагдана.");
    if (!detail.cv) throw notFound("CV файл байхгүй байна.");
    return download(mockPdf("HUSEL HR mock CV"), "application/octet-stream", `cv.${detail.cv.format}`);
  },

  "POST /employer/candidates/{id}/offers": async (ctx) => {
    const { company } = employer(ctx);
    requirePool(company);
    const { db, now } = ctx;
    const candidate = db.candidates.find((c) => c.id === ctx.params.id && c.poolVisible);
    const form = new FormCheck(asObject(await ctx.body()));
    const jobId = form.text("jobId");
    if (jobId && !db.jobs.some((job) => job.id === jobId && job.companyId === company.id && job.status === "open")) form.error("jobId", "Нээлттэй зараас сонгоно уу.");
    const message = form.text("message", { required: "Саналын текстээ бичнэ үү.", max: 1000 });
    const interviewFormat = form.oneOf("interviewFormat", ["inPerson", "online"] as const, "Ярилцлагын хэлбэрээ сонгоно уу.");
    const address = form.text("address", { required: interviewFormat === "inPerson" ? "Ярилцлагын хаягаа бичнэ үү." : false, max: 200 });
    const slotsRaw = form.body.proposedSlots;
    const slots = Array.isArray(slotsRaw) ? slotsRaw.filter((s): s is string => typeof s === "string" && !Number.isNaN(Date.parse(s))) : [];
    if (slots.length === 0 || slots.length > 3 || slots.length !== (slotsRaw as unknown[]).length) form.error("proposedSlots", "Ярилцлагын 1–3 цаг санал болгоно уу.");
    else if (slots.some((s) => Date.parse(s) <= now)) form.error("proposedSlots", "Ирээдүйн цаг сонгоно уу.");
    const respondBy = form.dateTime("respondBy", "Хариу өгөх хугацаагаа сонгоно уу.");
    if (respondBy && Date.parse(respondBy) <= now) form.error("respondBy", "Ирээдүйн огноо сонгоно уу.");
    form.done();
    if (!candidate) throw notFound("Горилогч олдсонгүй.");
    if (db.offers.some((o) => o.candidateId === candidate.id && o.companyId === company.id && o.status === "new" && Date.parse(o.respondBy) >= now)) {
      throw conflict("Энэ горилогчид илгээсэн санал хариу хүлээж байна.");
    }
    const offer: MockOffer = {
      id: nextId(db, "offer"),
      status: "new",
      companyId: company.id,
      jobId: jobId ?? null,
      candidateId: candidate.id,
      message: message!,
      interviewFormat: interviewFormat!,
      address: interviewFormat === "inPerson" ? address : null,
      proposedSlots: slots,
      respondBy: respondBy!,
      acceptedSlot: null,
      declineReason: null,
      createdAt: iso(now),
      respondedAt: null,
    };
    db.offers.push(offer);
    const seekerUser = db.users.find((u) => u.candidateId === candidate.id);
    if (seekerUser) notify(db, [seekerUser.id], "offer_received", `${company.name} ярилцлагад урьлаа.`, "/me/offers", now);
    return json(toOffer(db, offer), 201);
  },

  "GET /employer/stats": (ctx) => {
    const { company } = employer(ctx);
    const jobId = ctx.query.get("jobId") || null;
    if (jobId && !ctx.db.jobs.some((job) => job.id === jobId && job.companyId === company.id)) throw notFound("Зар олдсонгүй.");
    return json(statsFor(ctx.db, company, ctx.now, jobId));
  },

  "GET /employer/messages": (ctx) => {
    const { company } = employer(ctx);
    const fields: Record<string, string> = {};
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const thread = ctx.empty ? null : ctx.db.threads.find((t) => t.companyId === company.id);
    const messages = [...(thread?.messages ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json(paginate(messages, paging));
  },

  "POST /employer/messages": async (ctx) => {
    const { user, company } = employer(ctx);
    const form = new FormCheck(asObject(await ctx.body()));
    const text = form.text("text", { required: "Мессежээ бичнэ үү.", max: 2000 });
    form.done();
    const thread = threadFor(ctx.db, company);
    const message = { id: nextId(ctx.db, "msg"), text: text!, sender: "employer" as const, authorName: user.name, createdAt: iso(ctx.now) };
    thread.messages.push(message);
    thread.status = "unanswered";
    return json(message, 201);
  },

  "POST /employer/messages/read": (ctx) => {
    const { company } = employer(ctx);
    const thread = ctx.db.threads.find((t) => t.companyId === company.id);
    if (thread) thread.employerReadAt = iso(ctx.now);
    return json({ unreadCount: unreadMessages(thread) });
  },
};
