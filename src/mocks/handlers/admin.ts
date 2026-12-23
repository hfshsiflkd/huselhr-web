/** Админ (зуучлалын ажилтан): ажлын дараалал, байгууллага, зар, гомдол, мессеж, тусгай хүсэлт. Мөн тусгай хүсэлт, санал хүсэлт илгээх. */
import type { AdminDecided, AdminJob, AdminQueueItem, AdminQueuePage, AdminReportCase, AdminSpecialRequest, AdminSummary, AdminThread, JobChecklist } from "@/lib/api/schema";
import { nextId, toUbIso, type MockDb, type MockJob, type MockReportCase, type MockThread, type MockUser } from "../db";
import { assertNoFieldErrors, conflict, json, notFound, pageParams, paginate, queryEnum, requireUser, type MockContext } from "../http";
import { asObject, FormCheck } from "../validate";
import { companyById, jobById, orgDecided, toAdminOrg, toEmployerJobDetail } from "../views";
import { employerUserIds, notify } from "./seeker";
import type { MockRoutes } from "./types";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
/** Хариу өгөх зорилт (Admin-Home: байгууллага 1 ажлын өдөр, зар 4 цаг, мэдээлэл 2 цаг). Мессежийнх таамаг. */
const SLA_MINUTES = { org_verification: 24 * 60, job_review: 4 * 60, report: 2 * 60, message: 24 * 60 } as const;
const SEARCH_LIMIT = 50;
const SPECIAL_REQUEST_DAYS = 30;
const QUEUE_TYPES = ["org_verification", "job_review", "report", "message", "special_request"] as const;
const OPEN_STATUSES = new Set(["pending", "new", "unanswered", "active"]);

const iso = (ms: number) => toUbIso(ms);

function admin(ctx: MockContext) {
  return requireUser(ctx, "admin");
}

type LogKind = "org" | "job" | "report" | "message" | "special";

/** Шийдсэн хүн, цаг. Шийдсэн ажил тухайн ажилтанд оноогдоно. */
function decide(db: MockDb, kind: LogKind, id: string, user: MockUser, now: number): void {
  db.adminLog[`${kind}:${id}`] = { assigneeId: user.id, decided: { by: user.name, at: iso(now) } };
}

function logOf(db: MockDb, kind: LogKind, id: string): { assigneeId: string | null; decided: AdminDecided | null } {
  const log = db.adminLog[`${kind}:${id}`];
  return { assigneeId: log?.assigneeId ?? null, decided: log?.decided ?? null };
}

function jobDecided(db: MockDb, job: MockJob): AdminDecided | null {
  if (job.status === "pending") return null;
  return logOf(db, "job", job.id).decided ?? { by: "[ОВОГ НЭР]", at: job.postedAt ?? job.createdAt };
}

function threadDecided(db: MockDb, thread: MockThread): AdminDecided | null {
  if (thread.status === "unanswered") return null;
  const reply = thread.messages.findLast((message) => message.sender === "staff");
  return logOf(db, "message", thread.id).decided ?? (reply ? { by: reply.authorName, at: reply.createdAt } : null);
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
  if (/(^|[^а-яөү])нас/i.test(text)) {
    const age = /[0-9]+[–-][0-9]+ насны?/.exec(text)?.[0];
    flags.push({
      code: "age_limit",
      title: "Анхаарах: насны хязгаар",
      message: `${age ? `«${age}» гэсэн` : "Насны"} шаардлага байна. Ажлын шинж чанараас үндэслээгүй бол ялгаварлан гадуурхалт болно.`,
    });
  }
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
    decided: jobDecided(db, job),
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
    job: { id: job.id, title: job.title, status: job.status, orgId: company.id, orgName: company.name, orgPhone: company.phone },
    primaryReason: primary,
    reportCount: report.reports.length,
    status: report.status,
    lastReportedAt: sorted.at(-1)!.createdAt,
    waitingSince: sorted[0].createdAt,
    reports: [...report.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    decision: report.decision,
    replyToReporters: report.replyToReporters,
    decided: logOf(db, "report", report.id).decided,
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
    decided: threadDecided(db, thread),
  };
}

type QueueCore = Pick<AdminQueueItem, "id" | "type" | "targetId" | "title" | "status" | "waitingSince"> & Partial<AdminQueueItem>;

/** `slaMinutes` эсвэл `dueAt`. Шийдсэн ажил хугацаа хэтэрсэнд тооцогдохгүй. */
function queueItem(core: QueueCore, now: number, slaMinutes = 0): AdminQueueItem {
  const dueAt = core.dueAt ?? iso(Date.parse(core.waitingSince) + slaMinutes * MINUTE_MS);
  return {
    subtitle: null,
    assigneeId: null,
    count: null,
    code: null,
    orgName: null,
    requesterType: null,
    org: null,
    report: null,
    specialRequest: null,
    decided: null,
    ...core,
    dueAt,
    overdue: OPEN_STATUSES.has(core.status) && Date.parse(dueAt) < now,
  };
}

function pendingJobs(db: MockDb, companyId: string): number {
  return db.jobs.filter((job) => job.companyId === companyId && job.status === "pending").length;
}

function queueItems(db: MockDb, now: number): AdminQueueItem[] {
  const reasons = db.taxonomies.reportReasons;
  const items: AdminQueueItem[] = [];
  for (const company of db.companies) {
    items.push(
      queueItem(
        {
          id: `q-org-${company.id}`,
          type: "org_verification",
          targetId: company.id,
          title: company.name,
          subtitle: `Регистр ${company.registerNumber}`,
          status: company.verificationStatus,
          waitingSince: company.waitingSince ?? company.createdAt,
          org: { contactName: company.contactName, phone: company.phone, industry: company.industry, pendingJobsCount: pendingJobs(db, company.id) },
          assigneeId: logOf(db, "org", company.id).assigneeId,
          decided: orgDecided(db, company),
        },
        now,
        SLA_MINUTES.org_verification,
      ),
    );
  }
  for (const job of db.jobs) {
    const company = companyById(db, job.companyId);
    // «Баталгаажуулмагц хүлээгдэж буй зар хянах дараалалд орно» (Admin-Orgs).
    if (job.status === "pending" && company.verificationStatus !== "verified") continue;
    items.push(
      queueItem(
        {
          id: `q-job-${job.id}`,
          type: "job_review",
          targetId: job.id,
          title: job.title,
          subtitle: company.name,
          status: job.status,
          waitingSince: job.createdAt,
          code: job.orderCode,
          orgName: company.name,
          assigneeId: logOf(db, "job", job.id).assigneeId,
          decided: jobDecided(db, job),
        },
        now,
        SLA_MINUTES.job_review,
      ),
    );
  }
  for (const report of db.reports) {
    const view = toReportCase(db, report);
    items.push(
      queueItem(
        {
          id: `q-report-${report.id}`,
          type: "report",
          targetId: report.id,
          title: view.job.title,
          subtitle: reasons.find((r) => r.id === view.primaryReason)?.label ?? null,
          status: report.status,
          waitingSince: view.waitingSince,
          count: view.reportCount,
          orgName: view.job.orgName,
          report: { reason: view.primaryReason, lastReportedAt: view.lastReportedAt },
          ...logOf(db, "report", report.id),
        },
        now,
        SLA_MINUTES.report,
      ),
    );
  }
  for (const thread of db.threads) {
    if (thread.messages.length === 0) continue;
    const view = toAdminThread(db, thread);
    items.push(
      queueItem(
        {
          id: `q-msg-${thread.id}`,
          type: "message",
          targetId: thread.id,
          title: thread.subject,
          subtitle: view.counterpart.name,
          status: thread.status,
          waitingSince: view.lastMessageAt,
          count: thread.messages.length,
          orgName: view.counterpart.orgId ? view.counterpart.name : null,
          requesterType: view.counterpart.type,
          assigneeId: logOf(db, "message", thread.id).assigneeId,
          decided: view.decided,
        },
        now,
        SLA_MINUTES.message,
      ),
    );
  }
  for (const request of db.specialRequests) {
    items.push(
      queueItem(
        {
          id: `q-sr-${request.id}`,
          type: "special_request",
          targetId: request.id,
          title: request.code,
          subtitle: request.profession.label,
          status: request.status,
          waitingSince: request.createdAt,
          dueAt: request.validUntil,
          code: request.code,
          requesterType: request.requesterType,
          assigneeId: request.assigneeId,
          specialRequest: { stage: request.stage, professionLabel: request.profession.label },
          decided: logOf(db, "special", request.id).decided,
        },
        now,
      ),
    );
  }
  return items;
}

/** Хүлээгдэж буй нь хугацаа хэтэрсэн, дараа нь удаан хүлээсэн нь түрүүлнэ. Шийдсэн нь шинэ нь эхэндээ. */
function byUrgency(a: AdminQueueItem, b: AdminQueueItem): number {
  if (a.decided && b.decided) return b.decided.at.localeCompare(a.decided.at);
  return Number(b.overdue) - Number(a.overdue) || a.dueAt.localeCompare(b.dueAt);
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

function findThread(ctx: MockContext): MockThread {
  const thread = ctx.db.threads.find((t) => t.id === ctx.params.id);
  if (!thread) throw notFound("Харилцаа олдсонгүй.");
  return thread;
}

function toSpecialRequest(db: MockDb, request: Omit<AdminSpecialRequest, "decided">): AdminSpecialRequest {
  return { ...request, decided: logOf(db, "special", request.id).decided };
}

function findSpecialRequest(ctx: MockContext): Omit<AdminSpecialRequest, "decided"> {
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
    const paging = pageParams(query, fields);
    assertNoFieldErrors(fields);
    const all = ctx.empty ? [] : queueItems(db, now);
    const typed = all.filter((item) => (!type || item.type === type) && (scope === "all" || item.assigneeId === user.id));
    const statusCounts = [...new Set(typed.map((item) => item.status))].map((id) => ({ id, count: typed.filter((item) => item.status === id).length }));
    const list = typed
      .filter((item) => (status ? item.status === status : OPEN_STATUSES.has(item.status)))
      .sort(byUrgency);
    const body: AdminQueuePage = { ...paginate(list, paging), summary: summary(db, all, now), statusCounts };
    return json(body);
  },

  "POST /admin/search": async (ctx) => {
    admin(ctx);
    const { db, now } = ctx;
    const form = new FormCheck(asObject(await ctx.body()));
    const q = form.text("q", { required: "Хайх үгээ бичнэ үү.", max: 100 })?.toLocaleLowerCase("mn") ?? "";
    if (q && q.length < 2) form.error("q", "2-оос дээш тэмдэгт бичнэ үү.");
    form.done();
    const phone = (item: AdminQueueItem) => item.org?.phone ?? db.specialRequests.find((r) => item.type === "special_request" && r.id === item.targetId)?.requester.phone;
    const found = (ctx.empty ? [] : queueItems(db, now))
      .filter((item) => [item.title, item.subtitle, item.orgName, item.code, phone(item)].some((value) => value?.toLocaleLowerCase("mn").includes(q)))
      .sort((a, b) => Number(OPEN_STATUSES.has(b.status)) - Number(OPEN_STATUSES.has(a.status)) || byUrgency(a, b));
    return json({ items: found.slice(0, SEARCH_LIMIT), total: found.length });
  },

  "GET /admin/orgs/{id}": (ctx) => {
    admin(ctx);
    const company = ctx.db.companies.find((c) => c.id === ctx.params.id);
    if (!company) throw notFound("Байгууллага олдсонгүй.");
    return json(toAdminOrg(ctx.db, company));
  },

  "PATCH /admin/orgs/{id}": async (ctx) => {
    const user = admin(ctx);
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
      decide(db, "org", company.id, user, now);
      if (status === "verified") notify(db, employerUserIds(db, company.id), "org_verified", "Байгууллагын бүртгэл баталгаажлаа.", "/employer", now);
      if (status === "rejected") staffMessage(db, company.id, `Байгууллагын бүртгэлийг баталгаажуулах боломжгүй байна: ${rejectReason}`, now);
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
    const user = admin(ctx);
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
    if (status === "open" && companyById(db, job.companyId).verificationStatus !== "verified") throw conflict("Байгууллага баталгаажаагүй байна. Эхлээд байгууллагыг баталгаажуулна уу.");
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
    decide(db, "job", job.id, user, now);
    return json(toAdminJob(db, job));
  },

  "GET /admin/reports/{id}": (ctx) => {
    admin(ctx);
    return json(toReportCase(ctx.db, findReport(ctx)));
  },

  "PATCH /admin/reports/{id}": async (ctx) => {
    const user = admin(ctx);
    const { db, now } = ctx;
    const report = findReport(ctx);
    const form = new FormCheck(asObject(await ctx.body()));
    const decision = form.oneOf("decision", ["close_job_suspend_org", "warn_employer", "dismiss"] as const, "Шийдвэрээ сонгоно уу.");
    const reply = form.text("replyToReporters", { max: 1000 });
    form.done();
    if (report.status === "resolved") throw conflict("Энэ мэдээллийг шийдсэн байна.");
    const job = jobById(db, report.jobId)!;
    if (decision === "close_job_suspend_org") {
      job.status = "closed";
      job.closeReason = "admin";
      const company = companyById(db, job.companyId);
      company.verificationStatus = "rejected";
      company.rejectReason = "Гомдлын дагуу түр түдгэлзүүлсэн.";
      company.waitingSince = null;
      decide(db, "org", company.id, user, now);
      decide(db, "job", job.id, user, now);
    } else if (decision === "warn_employer") {
      staffMessage(db, job.companyId, `«${job.title}» зарын талаар гомдол ирсэн. Зарын нөхцөлийг журамд нийцүүлнэ үү.`, now);
    }
    report.status = "resolved";
    report.decision = decision;
    report.replyToReporters = reply;
    decide(db, "report", report.id, user, now);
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

  "GET /admin/messages/{id}": (ctx) => {
    admin(ctx);
    return json(toAdminThread(ctx.db, findThread(ctx)));
  },

  "PATCH /admin/messages/{id}": async (ctx) => {
    const user = admin(ctx);
    const thread = findThread(ctx);
    const form = new FormCheck(asObject(await ctx.body()));
    form.oneOf("status", ["resolved"] as const, "Төлөвөө сонгоно уу.");
    form.done();
    thread.status = "resolved";
    decide(ctx.db, "message", thread.id, user, ctx.now);
    return json(toAdminThread(ctx.db, thread));
  },

  "POST /admin/messages/{id}/replies": async (ctx) => {
    const user = admin(ctx);
    const thread = findThread(ctx);
    const form = new FormCheck(asObject(await ctx.body()));
    const text = form.text("text", { required: "Хариултаа бичнэ үү.", max: 2000 });
    form.done();
    const message = { id: nextId(ctx.db, "msg"), text: text!, sender: "staff" as const, authorName: user.name, createdAt: iso(ctx.now) };
    thread.messages.push(message);
    thread.status = "answered";
    decide(ctx.db, "message", thread.id, user, ctx.now);
    const recipients = thread.companyId ? employerUserIds(ctx.db, thread.companyId) : thread.seekerUserId ? [thread.seekerUserId] : [];
    notify(ctx.db, recipients, "message_received", "Зуучлалын ажилтан таны мессежид хариулав.", thread.companyId ? "/employer/messages" : null, ctx.now);
    return json(message, 201);
  },

  "GET /admin/special-requests/{id}": (ctx) => {
    admin(ctx);
    return json(toSpecialRequest(ctx.db, findSpecialRequest(ctx)));
  },

  "PATCH /admin/special-requests/{id}": async (ctx) => {
    const user = admin(ctx);
    const request = findSpecialRequest(ctx);
    const form = new FormCheck(asObject(await ctx.body()));
    const stage = form.oneOf("stage", ["registered", "conflict_check", "matching", "talking", "meeting"] as const, false);
    const status = form.oneOf("status", ["active", "closed"] as const, false);
    const note = form.has("note") ? form.text("note", { max: 1000 }) : undefined;
    const assigneeId = form.has("assigneeId") ? form.text("assigneeId") : form.body.assigneeId === null ? null : undefined;
    if (assigneeId && !ctx.db.users.some((u) => u.id === assigneeId && u.role === "admin")) form.error("assigneeId", "Ажилтан олдсонгүй.");
    const validUntil = form.has("validUntil") ? form.dateTime("validUntil") : null;
    form.done();
    if (stage || status) decide(ctx.db, "special", request.id, user, ctx.now);
    if (stage) request.stage = stage;
    if (status) request.status = status;
    if (note !== undefined) request.note = note;
    if (assigneeId !== undefined) request.assigneeId = assigneeId;
    if (validUntil) request.validUntil = validUntil;
    return json(toSpecialRequest(ctx.db, request));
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
    const request: MockDb["specialRequests"][number] = {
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
