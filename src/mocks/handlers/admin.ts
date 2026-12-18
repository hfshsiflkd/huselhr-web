/** Админ (зуучлалын ажилтан): ажлын дараалал, байгууллага, зар, гомдол, мессеж, тусгай хүсэлт. Мөн тусгай хүсэлт, санал хүсэлт илгээх. */
import type { AdminJob, AdminQueueItem, AdminQueuePage, AdminReportCase, AdminSpecialRequest, AdminSummary, AdminThread, JobChecklist } from "@/lib/api/schema";
import { nextId, toUbIso, type MockDb, type MockJob, type MockReportCase, type MockThread } from "../db";
import { assertNoFieldErrors, conflict, json, notFound, pageParams, paginate, queryEnum, requireUser, type MockContext } from "../http";
import { asObject, FormCheck } from "../validate";
import { companyById, jobById, toAdminOrg, toEmployerJobDetail } from "../views";
import { employerUserIds, notify } from "./seeker";
import type { MockRoutes } from "./types";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
/** Хариу өгөх хугацаа (SLA, таамаг: backend тохирно). */
const SLA_MINUTES = { org_verification: 24 * 60, job_review: 4 * 60, report: 24 * 60, message: 4 * 60 } as const;
const SPECIAL_REQUEST_DAYS = 30;
const QUEUE_TYPES = ["org_verification", "job_review", "report", "message", "special_request"] as const;
const OPEN_STATUSES = new Set(["pending", "new", "unanswered", "active"]);

const iso = (ms: number) => toUbIso(ms);

function admin(ctx: MockContext) {
  return requireUser(ctx, "admin");
}

function minutesSince(value: string, now: number): number {
  return Math.max(0, Math.round((now - Date.parse(value)) / MINUTE_MS));
}

function reviewChecklist(job: MockJob): JobChecklist {
  const stored = (job as MockJob & { reviewChecklist?: JobChecklist }).reviewChecklist;
  const done = job.status !== "pending";
  return stored ?? { salaryRealistic: done, noPaymentDemand: done, noDiscrimination: done, noDirectContact: done };
}

function jobFlags(job: MockJob): AdminJob["flags"] {
  const text = [job.title, ...job.requirements, ...job.duties].join(" ");
  const flags: AdminJob["flags"] = [];
  if (/нас/.test(text)) flags.push({ code: "age_limit", title: "Анхаарах: насны хязгаар", message: "Насны хязгаар ялгаварлан гадуурхалтад тооцогдож болзошгүй. Шаардлагыг засуулна уу." });
  if (/төлбөр|барьцаа/i.test(text)) flags.push({ code: "payment_demand", title: "Анхаарах: төлбөр шаардах", message: "Ажил горилогчоос төлбөр шаардахыг хориглоно." });
  if (/[0-9]{8}|@/.test(text)) flags.push({ code: "direct_contact", title: "Анхаарах: шууд холбоо барих", message: "Зарын текстэд утас, имэйл бичихгүй." });
  return flags;
}

function toAdminJob(db: MockDb, job: MockJob): AdminJob {
  const company = companyById(db, job.companyId);
  return {
    job: toEmployerJobDetail(db, job),
    submittedAt: job.createdAt,
    org: {
      id: company.id,
      name: company.name,
      verificationStatus: company.verificationStatus,
      supporterSince: company.supporterSince,
      openJobsCount: db.jobs.filter((j) => j.companyId === company.id && j.status === "open").length,
    },
    flags: jobFlags(job),
    checklist: reviewChecklist(job),
    resubmittable: job.resubmittable,
  };
}

function toReportCase(db: MockDb, report: MockReportCase): AdminReportCase {
  const job = jobById(db, report.jobId)!;
  const company = companyById(db, job.companyId);
  const sorted = [...report.reports].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const counts = new Map<string, number>();
  for (const r of report.reports) counts.set(r.reason, (counts.get(r.reason) ?? 0) + 1);
  const primary = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0] as AdminReportCase["primaryReason"];
  return {
    id: report.id,
    job: { id: job.id, title: job.title, orgId: company.id, orgName: company.name },
    primaryReason: primary,
    reportCount: report.reports.length,
    status: report.status,
    lastReportedAt: sorted.at(-1)!.createdAt,
    waitingSince: sorted[0].createdAt,
    reports: [...report.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    decision: report.decision,
    replyToReporters: report.replyToReporters,
  };
}

function toAdminThread(db: MockDb, thread: MockThread): AdminThread {
  const company = thread.companyId ? companyById(db, thread.companyId) : null;
  const seekerProfile = thread.seekerUserId ? db.profiles.find((p) => p.userId === thread.seekerUserId) : undefined;
  const last = thread.messages.at(-1)!;
  return {
    id: thread.id,
    counterpart: company
      ? { type: "employer", name: company.name, orgId: company.id, registerNumber: company.registerNumber, activeJobsCount: db.jobs.filter((j) => j.companyId === company.id && j.status === "open").length }
      : { type: "seeker", name: seekerProfile?.fullName ?? "[ОВОГ НЭР]", orgId: null, registerNumber: null, activeJobsCount: null },
    subject: thread.subject,
    status: thread.status,
    lastMessageAt: last.createdAt,
    lastMessagePreview: last.text.length > 80 ? `${last.text.slice(0, 79)}…` : last.text,
    messages: thread.messages,
  };
}

function due(from: string, minutes: number, now: number): Pick<AdminQueueItem, "dueAt" | "overdue"> {
  const dueMs = Date.parse(from) + minutes * MINUTE_MS;
  return { dueAt: iso(dueMs), overdue: dueMs < now };
}

function queueItems(db: MockDb, now: number): AdminQueueItem[] {
  const reasons = db.taxonomies.reportReasons;
  const items: AdminQueueItem[] = [];
  for (const company of db.companies) {
    if (company.verificationStatus !== "pending" && !company.waitingSince) continue;
    const since = company.waitingSince ?? company.createdAt;
    items.push({ id: `q-org-${company.id}`, type: "org_verification", targetId: company.id, title: company.name, subtitle: `Регистр ${company.registerNumber}`, status: company.verificationStatus, waitingSince: since, ...due(since, SLA_MINUTES.org_verification, now), assigneeId: null, count: null });
  }
  for (const job of db.jobs) {
    if (job.status !== "pending") continue;
    items.push({ id: `q-job-${job.id}`, type: "job_review", targetId: job.id, title: job.title, subtitle: companyById(db, job.companyId).name, status: job.status, waitingSince: job.createdAt, ...due(job.createdAt, SLA_MINUTES.job_review, now), assigneeId: null, count: null });
  }
  for (const report of db.reports) {
    const view = toReportCase(db, report);
    items.push({ id: `q-report-${report.id}`, type: "report", targetId: report.id, title: view.job.title, subtitle: reasons.find((r) => r.id === view.primaryReason)?.label ?? null, status: report.status, waitingSince: view.waitingSince, ...due(view.waitingSince, SLA_MINUTES.report, now), assigneeId: null, count: view.reportCount });
  }
  for (const thread of db.threads) {
    if (thread.messages.length === 0) continue;
    const view = toAdminThread(db, thread);
    items.push({ id: `q-msg-${thread.id}`, type: "message", targetId: thread.id, title: thread.subject, subtitle: view.counterpart.name, status: thread.status, waitingSince: view.lastMessageAt, ...due(view.lastMessageAt, SLA_MINUTES.message, now), assigneeId: null, count: thread.messages.length });
  }
  for (const request of db.specialRequests) {
    items.push({ id: `q-sr-${request.id}`, type: "special_request", targetId: request.id, title: request.code, subtitle: request.profession.label, status: request.status, waitingSince: request.createdAt, dueAt: request.validUntil, overdue: Date.parse(request.validUntil) < now, assigneeId: request.assigneeId, count: null });
  }
  return items;
}

function summary(db: MockDb, items: AdminQueueItem[], now: number): AdminSummary {
  const open = items.filter((item) => OPEN_STATUSES.has(item.status));
  const of = (type: AdminQueueItem["type"]) => open.filter((item) => item.type === type);
  const waits = (list: AdminQueueItem[]) => list.map((item) => minutesSince(item.waitingSince, now));
  const jobWaits = waits(of("job_review"));
  const messageWaits = waits(of("message"));
  return {
    orgs: { pending: of("org_verification").length, overdue: of("org_verification").filter((item) => item.overdue).length },
    jobs: { pending: jobWaits.length, avgWaitMinutes: jobWaits.length ? Math.round(jobWaits.reduce((a, b) => a + b, 0) / jobWaits.length) : null },
    reports: { new: of("report").length },
    messages: { unanswered: messageWaits.length, oldestWaitMinutes: messageWaits.length ? Math.max(...messageWaits) : null },
    specialRequests: { active: of("special_request").length },
    stats: {
      jobsPublishedThisWeek: db.jobs.filter((job) => job.postedAt && now - Date.parse(job.postedAt) < 7 * DAY_MS).length,
      verifiedOrgs: db.companies.filter((c) => c.verificationStatus === "verified").length,
      applicationsReceived: db.applications.length,
    },
  };
}

function findReport(ctx: MockContext): MockReportCase {
  const report = ctx.db.reports.find((r) => r.id === ctx.params.id);
  if (!report) throw notFound("Гомдол олдсонгүй.");
  return report;
}

function findSpecialRequest(ctx: MockContext): AdminSpecialRequest {
  const request = ctx.db.specialRequests.find((r) => r.id === ctx.params.id);
  if (!request) throw notFound("Хүсэлт олдсонгүй.");
  return request;
}

function staffMessage(db: MockDb, companyId: string, text: string, now: number): void {
  let thread = db.threads.find((t) => t.companyId === companyId);
  if (!thread) {
    thread = { id: nextId(db, "thread"), companyId, seekerUserId: null, subject: "Зуучлалын ажилтантай харилцах", status: "answered", messages: [] };
    db.threads.push(thread);
  }
  thread.messages.push({ id: nextId(db, "msg"), text, sender: "staff", authorName: "Зуучлалын ажилтан", createdAt: iso(now) });
  thread.status = "answered";
}

export const adminRoutes: MockRoutes = {
  "GET /admin/queue": (ctx) => {
    const user = admin(ctx);
    const { db, query, now } = ctx;
    const fields: Record<string, string> = {};
    const type = queryEnum(query, "type", QUEUE_TYPES, fields);
    const status = query.get("status") || null;
    const scope = queryEnum(query, "scope", ["all", "mine"] as const, fields) ?? "all";
    const q = query.get("q")?.trim().toLocaleLowerCase("mn") || null;
    if (q && q.length > 100) fields.q = "100 тэмдэгтээс ихгүй бичнэ үү.";
    const paging = pageParams(query, fields);
    assertNoFieldErrors(fields);
    const all = ctx.empty ? [] : queueItems(db, now);
    const typed = all.filter((item) => (!type || item.type === type) && (scope === "all" || item.assigneeId === user.id) && (!q || `${item.title} ${item.subtitle ?? ""}`.toLocaleLowerCase("mn").includes(q)));
    const statusCounts = [...new Set(typed.map((item) => item.status))].map((id) => ({ id, count: typed.filter((item) => item.status === id).length }));
    const list = typed
      .filter((item) => (status ? item.status === status : OPEN_STATUSES.has(item.status)))
      .sort((a, b) => Number(b.overdue) - Number(a.overdue) || a.waitingSince.localeCompare(b.waitingSince));
    const body: AdminQueuePage = { ...paginate(list, paging), summary: summary(db, all, now), statusCounts };
    return json(body);
  },

  "GET /admin/orgs/{id}": (ctx) => {
    admin(ctx);
    const company = ctx.db.companies.find((c) => c.id === ctx.params.id);
    if (!company) throw notFound("Байгууллага олдсонгүй.");
    return json(toAdminOrg(ctx.db, company));
  },

  "PATCH /admin/orgs/{id}": async (ctx) => {
    admin(ctx);
    const { db, now } = ctx;
    const company = db.companies.find((c) => c.id === ctx.params.id);
    const form = new FormCheck(asObject(await ctx.body()));
    const status = form.oneOf("status", ["pending", "verified", "rejected"] as const, false);
    const rejectReason = form.text("rejectReason", { required: status === "rejected" ? "Татгалзсан шалтгаанаа бичнэ үү." : false, max: 500 });
    const note = form.has("note") ? form.text("note", { max: 1000 }) : undefined;
    const rawChecklist = form.body.checklist as Record<string, unknown> | undefined;
    if (!company) throw notFound("Байгууллага олдсонгүй.");
    const checklist = rawChecklist && typeof rawChecklist === "object"
      ? { registryMatch: rawChecklist.registryMatch === true, phoneConfirmed: rawChecklist.phoneConfirmed === true, hiringNeedConfirmed: rawChecklist.hiringNeedConfirmed === true }
      : company.checklist;
    if (status === "verified" && !Object.values(checklist).every(Boolean)) form.error("checklist", "Шалгах жагсаалтыг бүрэн тэмдэглэнэ үү.");
    form.done();
    company.checklist = checklist;
    if (note !== undefined) company.note = note;
    if (status && status !== company.verificationStatus) {
      company.verificationStatus = status;
      company.rejectReason = status === "rejected" ? rejectReason : null;
      company.waitingSince = status === "pending" ? iso(now) : null;
      if (status === "verified") notify(db, employerUserIds(db, company.id), "org_verified", "Байгууллагын бүртгэл баталгаажлаа.", "/employer", now);
    }
    return json(toAdminOrg(db, company));
  },

  "GET /admin/jobs/{id}": (ctx) => {
    admin(ctx);
    const job = jobById(ctx.db, ctx.params.id);
    if (!job) throw notFound("Зар олдсонгүй.");
    return json(toAdminJob(ctx.db, job));
  },

  "PATCH /admin/jobs/{id}": async (ctx) => {
    admin(ctx);
    const { db, now } = ctx;
    const job = jobById(db, ctx.params.id) as (MockJob & { reviewChecklist?: JobChecklist }) | undefined;
    const form = new FormCheck(asObject(await ctx.body()));
    const status = form.oneOf("status", ["open", "rejected", "closed"] as const, "Шийдвэрээ сонгоно уу.");
    const rejectReason = form.text("rejectReason", { required: status === "rejected" ? "Буцаасан шалтгаанаа бичнэ үү." : false, max: 500 });
    const raw = form.body.checklist as Record<string, unknown> | undefined;
    const checklist = raw && typeof raw === "object"
      ? { salaryRealistic: raw.salaryRealistic === true, noPaymentDemand: raw.noPaymentDemand === true, noDiscrimination: raw.noDiscrimination === true, noDirectContact: raw.noDirectContact === true }
      : undefined;
    if (status === "open" && checklist && !Object.values(checklist).every(Boolean)) form.error("checklist", "Шалгах жагсаалтыг бүрэн тэмдэглэнэ үү.");
    form.done();
    if (!job) throw notFound("Зар олдсонгүй.");
    if ((status === "open" || status === "rejected") && job.status !== "pending") throw conflict("Зөвхөн хянагдаж буй зарыг шийдвэрлэнэ.");
    if (status === "closed" && job.status !== "open" && job.status !== "paused") throw conflict("Энэ төлөвт энэ үйлдлийг хийх боломжгүй.");
    if (checklist) job.reviewChecklist = checklist;
    const owners = employerUserIds(db, job.companyId);
    if (status === "open") {
      job.status = "open";
      job.postedAt = iso(now);
      job.expiresAt = iso(now + 30 * DAY_MS);
      job.isNew = true;
      job.rejectReason = null;
      job.resubmittable = null;
      notify(db, owners, "job_published", `«${job.title}» зар нийтлэгдлээ.`, "/employer/jobs", now);
    } else if (status === "rejected") {
      job.status = "rejected";
      job.rejectReason = rejectReason;
      job.resubmittable = form.body.resubmittable !== false;
      notify(db, owners, "job_rejected", `«${job.title}» зарыг буцаалаа: ${rejectReason}.`, "/employer/jobs", now);
    } else {
      job.status = "closed";
      job.closeReason = "admin";
    }
    return json(toAdminJob(db, job));
  },

  "GET /admin/reports/{id}": (ctx) => {
    admin(ctx);
    return json(toReportCase(ctx.db, findReport(ctx)));
  },

  "PATCH /admin/reports/{id}": async (ctx) => {
    admin(ctx);
    const { db, now } = ctx;
    const report = findReport(ctx);
    const form = new FormCheck(asObject(await ctx.body()));
    const decision = form.oneOf("decision", ["close_job_suspend_org", "warn_employer", "dismiss"] as const, "Шийдвэрээ сонгоно уу.");
    const reply = form.text("replyToReporters", { max: 1000 });
    form.done();
    const job = jobById(db, report.jobId)!;
    if (decision === "close_job_suspend_org") {
      job.status = "closed";
      job.closeReason = "admin";
      const company = companyById(db, job.companyId);
      company.verificationStatus = "rejected";
      company.rejectReason = "Гомдлын дагуу түр түдгэлзүүлсэн.";
    } else if (decision === "warn_employer") {
      staffMessage(db, job.companyId, `«${job.title}» зарын талаар гомдол ирсэн. Зарын нөхцөлийг журамд нийцүүлнэ үү.`, now);
    }
    report.status = "resolved";
    report.decision = decision;
    report.replyToReporters = reply;
    return json(toReportCase(db, report));
  },

  "GET /admin/messages": (ctx) => {
    admin(ctx);
    const fields: Record<string, string> = {};
    const filter = queryEnum(ctx.query, "filter", ["unanswered", "all"] as const, fields) ?? "unanswered";
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const threads = (ctx.empty ? [] : ctx.db.threads.filter((t) => t.messages.length > 0)).map((t) => toAdminThread(ctx.db, t));
    const unanswered = threads.filter((t) => t.status === "unanswered");
    const list = (filter === "unanswered" ? unanswered : threads).sort((a, b) => a.lastMessageAt.localeCompare(b.lastMessageAt));
    return json({ ...paginate(list, paging), counts: { unanswered: unanswered.length, all: threads.length } });
  },

  "POST /admin/messages/{id}/replies": async (ctx) => {
    const user = admin(ctx);
    const thread = ctx.db.threads.find((t) => t.id === ctx.params.id);
    if (!thread) throw notFound("Харилцаа олдсонгүй.");
    const form = new FormCheck(asObject(await ctx.body()));
    const text = form.text("text", { required: "Хариултаа бичнэ үү.", max: 2000 });
    form.done();
    const message = { id: nextId(ctx.db, "msg"), text: text!, sender: "staff" as const, authorName: user.name, createdAt: iso(ctx.now) };
    thread.messages.push(message);
    thread.status = "answered";
    const recipients = thread.companyId ? employerUserIds(ctx.db, thread.companyId) : thread.seekerUserId ? [thread.seekerUserId] : [];
    notify(ctx.db, recipients, "message_received", "Зуучлалын ажилтан таны мессежид хариулав.", thread.companyId ? "/employer/messages" : null, ctx.now);
    return json(message, 201);
  },

  "GET /admin/special-requests/{id}": (ctx) => {
    admin(ctx);
    return json(findSpecialRequest(ctx));
  },

  "PATCH /admin/special-requests/{id}": async (ctx) => {
    admin(ctx);
    const request = findSpecialRequest(ctx);
    const form = new FormCheck(asObject(await ctx.body()));
    const stage = form.oneOf("stage", ["registered", "conflict_check", "matching", "talking", "meeting"] as const, false);
    const status = form.oneOf("status", ["active", "closed"] as const, false);
    const note = form.has("note") ? form.text("note", { max: 1000 }) : undefined;
    const assigneeId = form.has("assigneeId") ? form.text("assigneeId") : form.body.assigneeId === null ? null : undefined;
    if (assigneeId && !ctx.db.users.some((u) => u.id === assigneeId && u.role === "admin")) form.error("assigneeId", "Ажилтан олдсонгүй.");
    const validUntil = form.has("validUntil") ? form.dateTime("validUntil") : null;
    form.done();
    if (stage) request.stage = stage;
    if (status) request.status = status;
    if (note !== undefined) request.note = note;
    if (assigneeId !== undefined) request.assigneeId = assigneeId;
    if (validUntil) request.validUntil = validUntil;
    return json(request);
  },

  "POST /special-requests": async (ctx) => {
    const user = requireUser(ctx, "seeker", "employer");
    const { db, now } = ctx;
    const tx = db.taxonomies;
    const form = new FormCheck(asObject(await ctx.body()));
    const requesterType = form.oneOf("requesterType", ["seeker", "employer"] as const, "Хүсэлтийн төрлөө сонгоно уу.");
    const profession = form.tax("professionId", tx.professions, "Мэргэжлээ сонгоно уу.");
    const industryGroup = form.tax("industryGroupId", tx.industries, "Салбараа сонгоно уу.");
    const currentEmployer = form.text("currentEmployer", { max: 120 });
    const previousEmployers = form.stringList("previousEmployers", { maxItems: 10, maxLength: 120 });
    const preferredContactTime = form.tax("preferredContactTimeId", tx.contactTimes, false);
    form.done();
    const profile = db.profiles.find((p) => p.userId === user.id);
    const company = user.companyId ? companyById(db, user.companyId) : null;
    const request: AdminSpecialRequest = {
      id: nextId(db, "sr"),
      code: "ТҮ-[КОД]",
      requesterType: requesterType!,
      requester: { name: profile?.fullName ?? company?.contactName ?? user.name ?? "[ОВОГ НЭР]", phone: profile?.phone ?? company?.phone ?? "[УТАС]", email: profile?.email ?? company?.email ?? null },
      profession: profession!,
      industryGroup: industryGroup!,
      currentEmployer,
      previousEmployers,
      preferredContactTime,
      stage: "registered",
      status: "active",
      validUntil: iso(now + SPECIAL_REQUEST_DAYS * DAY_MS),
      note: null,
      assigneeId: null,
      createdAt: iso(now),
    };
    db.specialRequests.unshift(request);
    return json({ id: request.id, code: request.code, status: request.status, stage: request.stage, validUntil: request.validUntil }, 201);
  },

  "POST /feedback": async (ctx) => {
    const form = new FormCheck(asObject(await ctx.body()));
    const topicId = form.tax("topicId", ctx.db.taxonomies.helpTopics, "Сэдвээ сонгоно уу.");
    const phone = form.phone("phone");
    const message = form.text("message", { required: "Санал хүсэлтээ бичнэ үү.", max: 1000 });
    form.done();
    const entry = { id: nextId(ctx.db, "feedback"), topicId: topicId!.id, phone: phone!, message: message!, createdAt: iso(ctx.now) };
    ctx.db.feedback.push(entry);
    return json({ id: entry.id }, 201);
  },
};
