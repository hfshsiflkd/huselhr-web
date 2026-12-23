/** Горилогчийн endpoint: profile, applications, saved, alerts, notifications, offers. */
import type { Alert, CompletenessItem, CvFile, MatchingJobPage, Profile, ProfileStatus, SeekerApplicationPage } from "@/lib/api/schema";
import { consumeCode, issueCode, sessionCookie } from "./auth";
import { formatMegabytes, uploadLimits } from "@/config/uploads";
import { nextId, toUbIso, type MockApplication, type MockCandidate, type MockDb, type MockProfile, type MockUser } from "../db";
import { conflict, fail, forbidden, json, noContent, notFound, pageParams, paginate, assertNoFieldErrors, queryEnum, requireUser, type MockContext } from "../http";
import { asObject, FormCheck, MSG } from "../validate";
import { companyById, isJobPublic, jobById, matchingJobs, toCompanySummary, toJob, toOffer, toProfile, toSeekerApplication } from "../views";
import { filterJobs } from "./public";
import type { MockRoutes } from "./types";

const DAY_MS = 86_400_000;
const PROFILE_ACTIVE_DAYS = 30;
const CONSENT_CODE = "АГХЗГ-1.0";

const ACTIVE_APPLICATION = new Set(["new", "seen", "interview", "selected"]);

function seeker(ctx: MockContext): MockUser {
  return requireUser(ctx, "seeker");
}

function profileOf(db: MockDb, user: MockUser): MockProfile | undefined {
  return db.profiles.find((profile) => profile.userId === user.id);
}

function iso(ms: number): string {
  return toUbIso(ms);
}

export function notify(db: MockDb, userIds: string[], type: MockDb["notifications"][number]["type"], text: string, link: string | null, now: number): void {
  for (const userId of userIds) {
    db.notifications.unshift({ id: nextId(db, "ntf"), userId, type, text, link, read: false, createdAt: iso(now) });
  }
}

export function employerUserIds(db: MockDb, companyId: string): string[] {
  return db.users.filter((user) => user.role === "employer" && user.companyId === companyId).map((user) => user.id);
}

function completeness(profile: Omit<Profile, "completeness" | "completenessItems">): { completeness: number; completenessItems: CompletenessItem[] } {
  const items: CompletenessItem[] = [
    { key: "basic", label: "Үндсэн мэдээлэл", done: true, weight: 25 },
    { key: "personal", label: "Хувийн мэдээлэл", done: profile.birthYear !== null && profile.gender !== null, weight: 15 },
    { key: "education", label: "Боловсрол", done: profile.educationLevel !== null, weight: 15 },
    { key: "experience", label: "Ажлын туршлага", done: profile.lastPosition !== null || profile.experience.id === "none", weight: 20 },
    { key: "skills", label: "Ур чадвар, сургалт", done: profile.about !== null && profile.about.length > 0, weight: 15 },
    { key: "cv", label: "CV файл", done: profile.cv !== null, weight: 10 },
  ];
  return { completeness: items.filter((item) => item.done).reduce((sum, item) => sum + item.weight, 0), completenessItems: items };
}

function syncCandidate(db: MockDb, user: MockUser, profile: MockProfile): void {
  const candidateId = user.candidateId ?? `cand-${user.id}`;
  user.candidateId = candidateId;
  user.name = profile.fullName;
  const existing = db.candidates.find((candidate) => candidate.id === candidateId);
  const highlights = [profile.driverLicense.id !== "none" && profile.driverLicense.id !== "any" ? `Жолооны үнэмлэх ${profile.driverLicense.label.replace(" ангилал", "")}` : null, ...profile.salesChannels.map((c) => c.label)].filter((h): h is string => Boolean(h)).slice(0, 3);
  const record: MockCandidate = {
    id: candidateId,
    profileType: profile.kind,
    desiredOccupations: [profile.desiredJob.label],
    experience: profile.experience,
    location: profile.location,
    startTiming: profile.startTiming,
    highlights,
    matchScore: profile.kind === "quick" ? null : (existing?.matchScore ?? 70),
    name: profile.fullName,
    phone: profile.phone,
    lastPosition: profile.lastPosition,
    salesChannels: profile.salesChannels,
    products: profile.products,
    salaryExpectation: profile.salaryExpectation,
    education: { level: profile.educationLevel, major: profile.major },
    driverLicense: profile.driverLicense,
    cv: profile.cv,
    professionIds: [profile.desiredJob.id],
    poolVisible: profile.poolConsent && profile.status === "active",
  };
  if (existing) Object.assign(existing, record);
  else db.candidates.push(record);
}

async function saveProfile(ctx: MockContext): Promise<Response> {
  const user = seeker(ctx);
  const { db, now } = ctx;
  const tx = db.taxonomies;
  const current = profileOf(db, user);
  const input = asObject(await ctx.body());
  const patch = ctx.request.method === "PATCH";
  if(patch && !current) throw notFound("Анкет үүсгээгүй байна.");
  if(patch && !Object.keys(input).length) throw fail(400,"VALIDATION_FAILED","Хадгалах талбараа сонгоно уу.");
  const previous = patch ? current : undefined;
  const form = new FormCheck(previous ? {
    kind:previous.kind, fullName:previous.fullName,phone:previous.phone,
    locationId:previous.location.id,desiredJobId:previous.desiredJob.id,experienceId:previous.experience.id,
    driverLicenseId:previous.driverLicense.id,scheduleId:previous.schedule.id,
    salesChannelIds:previous.salesChannels.map(item=>item.id),birthYear:previous.birthYear,gender:previous.gender,
    email:previous.email,registerNumber:previous.registerNumber,educationLevelId:previous.educationLevel?.id,
    major:previous.major,lastPosition:previous.lastPosition,salaryExpectationId:previous.salaryExpectation?.id,
    startTimingId:previous.startTiming?.id,productIds:previous.products.map(item=>item.id),about:previous.about,
    hideFromCurrentEmployer:previous.hideFromCurrentEmployer,cvFileId:previous.cv?.id,...input
  }: input);
  const kind = form.oneOf("kind", ["quick", "full"] as const, "Анкетын төрлөө сонгоно уу.");
  const full = kind === "full";
  const fullName = form.text("fullName", { required: "Овог нэрээ бичнэ үү.", max: 100 });
  const phone = previous && !("phone" in input) ? previous.phone : form.phone("phone");
  const location = form.tax("locationId", tx.locations, "Байршлаа сонгоно уу.");
  const desiredJob = form.tax("desiredJobId", tx.professions, "Хүссэн ажлаа сонгоно уу.");
  const experience = form.tax("experienceId", tx.experience, "Туршлагаа сонгоно уу.");
  const driverLicense = form.tax("driverLicenseId", tx.driverLicenses, "Жолооны үнэмлэхээ сонгоно уу.");
  const schedule = form.tax("scheduleId", tx.schedules, "Ажлын цагаа сонгоно уу.");
  const salesChannels = form.taxList("salesChannelIds", tx.salesChannels);
  const year = new Date(now).getUTCFullYear();
  const birthYear = form.int("birthYear", { required: full ? "Төрсөн оноо оруулна уу." : undefined, min: year - 80, max: year - 16, message: "Төрсөн оноо зөв оруулна уу." });
  const gender = form.oneOf("gender", ["male", "female"] as const, full ? "Хүйсээ сонгоно уу." : false);
  const email = previous && !("email" in input) ? previous.email : form.email("email", false);
  const registerNumber = previous && !("registerNumber" in input) ? previous.registerNumber : form.pattern("registerNumber", /^[А-ЯЁӨҮ]{2}[0-9]{8}$/, MSG.personRegister, false);
  const educationLevel = form.tax("educationLevelId", tx.educationLevels, full ? "Боловсролоо сонгоно уу." : false);
  const major = form.text("major", { max: 100 });
  const lastPosition = form.text("lastPosition", { max: 100 });
  const salaryExpectation = form.tax("salaryExpectationId", tx.salaryExpectations, full ? "Цалингийн хүлээлтээ сонгоно уу." : false);
  const startTiming = form.tax("startTimingId", tx.startTimings, full ? "Ажилд орох хугацаагаа сонгоно уу." : false);
  const products = form.taxList("productIds", tx.productCategories);
  const about = form.text("about", { max: 500 });
  const consentAccepted = form.bool("consentAccepted", current ? {} : { mustBeTrue: MSG.consent });
  const cvFileId = form.text("cvFileId");
  const cv = cvFileId ? (current?.cv?.id === cvFileId ? current.cv : db.cvFiles.find(row => row.userId===user.id&&row.file.id===cvFileId)?.file ?? null) : null;
  if (cvFileId && !cv) form.error("cvFileId", "Файл олдсонгүй. Дахин хавсаргана уу.");
  const prefs = form.body.notificationPrefs;
  form.done();

  const base = {
    kind: kind!,
    status: current?.status ?? ("active" as const),
    activeUntil: current?.activeUntil ?? iso(now + PROFILE_ACTIVE_DAYS * DAY_MS),
    fullName: fullName!,
    phone: phone!,
    location: location!,
    desiredJob: desiredJob!,
    experience: experience!,
    driverLicense: driverLicense!,
    schedule: schedule!,
    salesChannels,
    birthYear,
    gender,
    email,
    registerNumber,
    educationLevel,
    major,
    lastPosition,
    salaryExpectation,
    startTiming,
    products,
    about,
    poolConsent: form.body.poolConsent === undefined ? (current?.poolConsent ?? true) : form.body.poolConsent === true,
    hideFromCurrentEmployer: form.body.hideFromCurrentEmployer === true,
    cv,
    consent: current && !consentAccepted ? current.consent : { contractCode: CONSENT_CODE, acceptedAt: iso(now), acceptedBy: null },
    notificationPrefs:
      prefs && typeof prefs === "object"
        ? { sms: (prefs as Record<string, unknown>).sms === true, email: (prefs as Record<string, unknown>).email === true, associationNews: (prefs as Record<string, unknown>).associationNews === true }
        : (current?.notificationPrefs ?? { sms: true, email: false, associationNews: false }),
    profileViews30d: current?.profileViews30d ?? 0,
    updatedAt: iso(now),
  };
  const profile: MockProfile = { userId: user.id, ...base, ...completeness(base) };
  if (current) Object.assign(current, profile);
  else db.profiles.push(profile);
  syncCandidate(db, user, current ?? profile);
  return json(toProfile(current ?? profile));
}

function applicationsOf(db: MockDb, user: MockUser): MockApplication[] {
  return db.applications.filter((application) => application.candidateId === user.candidateId).sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
}

function expireOffers(db: MockDb, now: number): void {
  for (const offer of db.offers) {
    if (offer.status === "new" && Date.parse(offer.respondBy) < now) offer.status = "expired";
  }
}

function alertLabel(db: MockDb, criteria: Alert["criteria"]): string {
  const tx = db.taxonomies;
  const pick = (ids: string[] | undefined, list: { id: string; label: string }[]) => (ids ?? []).map((id) => list.find((item) => item.id === id)?.label).filter(Boolean);
  const parts = [
    criteria.q ? `«${criteria.q}»` : null,
    ...pick(criteria.profession, tx.professions),
    ...pick(criteria.level, tx.levels),
    ...pick(criteria.schedule, tx.schedules),
    ...pick(criteria.quick, tx.quickFilters),
    ...pick(criteria.location, tx.locations),
    criteria.salaryMin ? `${criteria.salaryMin.toLocaleString("en-US")}₮-аас` : null,
  ].filter(Boolean);
  return parts.join(" · ");
}

function criteriaFromBody(db: MockDb, form: FormCheck): Alert["criteria"] | null {
  const raw = form.body.criteria;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    form.error("criteria", "Хайлтын нөхцөл сонгоно уу.");
    return null;
  }
  const source = raw as Record<string, unknown>;
  const tx = db.taxonomies;
  const lists = { location: tx.locations, profession: tx.professions, level: tx.levels, schedule: tx.schedules, quick: tx.quickFilters } as const;
  const criteria: Alert["criteria"] = {};
  for (const [key, list] of Object.entries(lists) as [keyof typeof lists, (typeof lists)[keyof typeof lists]][]) {
    const value = source[key];
    if (value === undefined) continue;
    if (!Array.isArray(value) || value.some((id) => !list.some((item) => item.id === id))) {
      form.error("criteria", MSG.invalidChoice);
      continue;
    }
    if (value.length > 0) criteria[key] = value as string[];
  }
  if (typeof source.q === "string" && source.q.trim()) criteria.q = source.q.trim().slice(0, 100);
  for (const key of ["salaryMin", "salaryMax"] as const) {
    const value = source[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) form.error("criteria", "Цалингийн дүнг зөв оруулна уу.");
    else criteria[key] = value;
  }
  if (Object.keys(criteria).length === 0) form.error("criteria", "Хайлтын нөхцөл сонгоно уу.");
  return criteria;
}

/** multipart `file` → CvFile (формат, хэмжээг src/config/uploads.ts-ээр шалгана). */
async function readCvUpload(ctx: MockContext): Promise<CvFile> {
  const limit = uploadLimits.cv;
  let file: FormDataEntryValue | null = null;
  try {
    file = (await ctx.request.formData()).get("file");
  } catch {
    file = null;
  }
  if (!file || typeof file === "string") throw fail(400, "VALIDATION_FAILED", "Мэдээллээ шалгана уу.", { fields: { file: "Файлаа сонгоно уу." } });
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const format = (limit.formats as readonly string[]).includes(extension) ? (extension as CvFile["format"]) : null;
  const fields: Record<string, string> = {};
  if (!format) fields.file = `Зөвхөн ${limit.formats.map((f) => f.toUpperCase()).join(", ")} файл байршуулна.`;
  else if (file.size > limit.maxBytes) fields.file = `Файлын хэмжээ ${formatMegabytes(limit.maxBytes)}-аас ихгүй байна (${formatMegabytes(file.size)}).`;
  assertNoFieldErrors(fields);
  return { id: nextId(ctx.db, "cv"), fileName: file.name.slice(0, 200), format: format!, sizeBytes: file.size, uploadedAt: iso(ctx.now), url: null };
}

export const seekerRoutes: MockRoutes = {
  "GET /me/matches": (ctx) => {
    const user = seeker(ctx);
    const fields: Record<string, string> = {};
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const profile = profileOf(ctx.db, user);
    if (!profile) throw notFound("Анкет үүсгээгүй байна.");
    const jobs = ctx.empty ? [] : matchingJobs(ctx.db, profile);
    const page = paginate(jobs, paging);
    const body: MatchingJobPage = {
      ...page,
      items: page.items.map((job) => toJob(ctx.db, job, user)),
      basis: { profession: profile.desiredJob, location: profile.location },
    };
    return json(body);
  },

  "POST /me/profile/cv": async (ctx) => {
    const user = seeker(ctx);
    const cv = await readCvUpload(ctx);
    ctx.db.cvFiles.push({userId:user.id,file:cv});
    const profile = profileOf(ctx.db, user);
    if (profile) {profile.cv = cv;Object.assign(profile,completeness(profile));syncCandidate(ctx.db,user,profile);}
    return json(cv, 201);
  },

  "DELETE /me/profile/cv": (ctx) => {
    const profile = profileOf(ctx.db, seeker(ctx));
    if (!profile?.cv) throw notFound("CV файл байхгүй байна.");
    ctx.db.cvFiles=ctx.db.cvFiles.filter(row=>row.file.id!==profile.cv?.id);
    profile.cv = null;
    Object.assign(profile,completeness(profile));
    syncCandidate(ctx.db,seeker(ctx),profile);
    return noContent();
  },

  "POST /jobs/{id}/applications": async (ctx) => {
    const user = seeker(ctx);
    const { db, now } = ctx;
    const job = jobById(db, ctx.params.id);
    if (!job || !isJobPublic(job)) throw notFound("Зар олдсонгүй.");
    const profile = profileOf(db, user);
    if (!profile || !user.candidateId) throw forbidden("Өргөдөл илгээхийн өмнө анкетаа бөглөнө үү.");
    const form = new FormCheck(asObject((await ctx.body()) ?? {}));
    const message = form.text("message", { max: 500 });
    const cvFileId = form.text("cvFileId");
    if (cvFileId && profile.cv?.id !== cvFileId && !db.cvFiles.some(row => row.userId===user.id&&row.file.id===cvFileId)) form.error("cvFileId", "Файл олдсонгүй. Дахин хавсаргана уу.");
    form.done();
    if (job.status !== "open") throw conflict("Энэ зар хаагдсан.");
    if (db.applications.some((a) => a.jobId === job.id && a.candidateId === user.candidateId && a.status !== "withdrawn")) {
      throw conflict("Та энэ зарт өргөдөл илгээсэн байна.");
    }
    const candidate = db.candidates.find((c) => c.id === user.candidateId);
    const application: MockApplication = {
      id: nextId(db, "app"),
      jobId: job.id,
      candidateId: user.candidateId,
      status: "new",
      appliedAt: iso(now),
      seenAt: null,
      interview: null,
      message,
      matchScore: candidate?.matchScore ?? null,
      employerNote: null,
    };
    db.applications.push(application);
    notify(db, employerUserIds(db, job.companyId), "application_received", `${profile.fullName} «${job.title}» зарт өргөдөл илгээлээ.`, "/employer/applications", now);
    return json(toSeekerApplication(db, application), 201);
  },

  "GET /me/profile": (ctx) => {
    const profile = profileOf(ctx.db, seeker(ctx));
    if (!profile) throw notFound("Анкет үүсгээгүй байна.");
    return json(toProfile(profile));
  },

  "PUT /me/profile": saveProfile,

  "PATCH /me/profile": saveProfile,

  "POST /me/profile/deletion-code": (ctx)=>{
    const user=seeker(ctx);
    return issueCode(ctx,"delete:"+user.id,user.phoneMasked);
  },

  "DELETE /me/profile": async ctx=>{
    const user=seeker(ctx);
    const {db}=ctx;
    const {code}=asObject(await ctx.body());
    consumeCode(ctx,"delete:"+user.id,code);
    db.cvFiles=db.cvFiles.filter(row=>row.userId!==user.id);
    db.profiles=db.profiles.filter(p=>p.userId!==user.id);
    db.candidates=db.candidates.filter(c=>c.id!==user.candidateId);
    db.applications=db.applications.filter(a=>a.candidateId!==user.candidateId);
    db.offers=db.offers.filter(o=>o.candidateId!==user.candidateId);
    db.savedJobs=db.savedJobs.filter(j=>j.userId!==user.id);
    db.follows=db.follows.filter(f=>f.userId!==user.id);
    db.alerts=db.alerts.filter(a=>a.userId!==user.id);
    db.notifications=db.notifications.filter(n=>n.userId!==user.id);
    db.users=db.users.filter(u=>u.id!==user.id);
    for(const [key,session] of db.sessions)if(session.userId===user.id)db.sessions.delete(key);
    return noContent({"Set-Cookie":sessionCookie(ctx,"",0)});
  },

  "PATCH /me/profile/status": async (ctx) => {
    const profile = profileOf(ctx.db, seeker(ctx));
    const form = new FormCheck(asObject(await ctx.body()));
    const action = form.oneOf("action", ["activate", "deactivate", "extend"] as const);
    form.done();
    if (!profile) throw notFound("Анкет үүсгээгүй байна.");
    const { now } = ctx;
    if (action === "deactivate") {
      profile.status = "inactive";
      profile.activeUntil = null;
    } else {
      const from = action === "extend" && profile.activeUntil ? Math.max(now, Date.parse(profile.activeUntil)) : now;
      profile.status = "active";
      profile.activeUntil = iso(from + PROFILE_ACTIVE_DAYS * DAY_MS);
    }
    const candidate = ctx.db.candidates.find((c) => c.id === ctx.user?.candidateId);
    if (candidate) candidate.poolVisible = profile.poolConsent && profile.status === "active";
    const body: ProfileStatus = { status: profile.status, activeUntil: profile.activeUntil };
    return json(body);
  },

  "GET /me/applications": (ctx) => {
    const user = seeker(ctx);
    const fields: Record<string, string> = {};
    const state = queryEnum(ctx.query, "state", ["all", "active", "closed"] as const, fields) ?? "all";
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const all = ctx.empty ? [] : applicationsOf(ctx.db, user);
    const active = all.filter((a) => ACTIVE_APPLICATION.has(a.status));
    const closed = all.filter((a) => !ACTIVE_APPLICATION.has(a.status));
    const list = state === "active" ? active : state === "closed" ? closed : all;
    const page = paginate(list, paging);
    const body: SeekerApplicationPage = {
      ...page,
      items: page.items.map((a) => toSeekerApplication(ctx.db, a)),
      counts: { all: all.length, active: active.length, closed: closed.length },
    };
    return json(body);
  },

  "DELETE /me/applications/{id}": (ctx) => {
    const user = seeker(ctx);
    const application = ctx.db.applications.find((a) => a.id === ctx.params.id && a.candidateId === user.candidateId);
    if (!application) throw notFound("Өргөдөл олдсонгүй.");
    if (!["new", "seen", "interview"].includes(application.status)) throw conflict("Энэ өргөдлийг буцаах боломжгүй.");
    application.status = "withdrawn";
    return noContent();
  },

  "GET /me/saved": (ctx) => {
    const user = seeker(ctx);
    const fields: Record<string, string> = {};
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const saved = ctx.empty ? [] : ctx.db.savedJobs.filter((s) => s.userId === user.id).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    const page = paginate(saved, paging);
    return json({ ...page, items: page.items.map((s) => ({ job: toJob(ctx.db, jobById(ctx.db, s.jobId)!, user), savedAt: s.savedAt })) });
  },

  "PUT /me/saved/{jobId}": (ctx) => {
    const user = seeker(ctx);
    const job = jobById(ctx.db, ctx.params.jobId);
    if (!job || !isJobPublic(job)) throw notFound("Зар олдсонгүй.");
    if (!ctx.db.savedJobs.some((s) => s.userId === user.id && s.jobId === job.id)) {
      ctx.db.savedJobs.push({ userId: user.id, jobId: job.id, savedAt: iso(ctx.now) });
    }
    return noContent();
  },

  "DELETE /me/saved/{jobId}": (ctx) => {
    const user = seeker(ctx);
    ctx.db.savedJobs = ctx.db.savedJobs.filter((s) => !(s.userId === user.id && s.jobId === ctx.params.jobId));
    return noContent();
  },

  "GET /me/follows": (ctx) => {
    const user = seeker(ctx);
    const fields: Record<string, string> = {};
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const follows = ctx.empty ? [] : ctx.db.follows.filter((f) => f.userId === user.id).sort((a, b) => b.followedAt.localeCompare(a.followedAt));
    const page = paginate(follows, paging);
    return json({ ...page, items: page.items.map((f) => ({ company: toCompanySummary(ctx.db, companyById(ctx.db, f.companyId)), followedAt: f.followedAt })) });
  },

  "PUT /me/follows/{companyId}": (ctx) => {
    const user = seeker(ctx);
    const company = ctx.db.companies.find((c) => c.id === ctx.params.companyId && c.verificationStatus === "verified");
    if (!company) throw notFound("Байгууллага олдсонгүй.");
    if (!ctx.db.follows.some((f) => f.userId === user.id && f.companyId === company.id)) {
      ctx.db.follows.push({ userId: user.id, companyId: company.id, followedAt: iso(ctx.now) });
    }
    return noContent();
  },

  "DELETE /me/follows/{companyId}": (ctx) => {
    const user = seeker(ctx);
    ctx.db.follows = ctx.db.follows.filter((f) => !(f.userId === user.id && f.companyId === ctx.params.companyId));
    return noContent();
  },

  "GET /me/alerts": (ctx) => {
    const user = seeker(ctx);
    const fields: Record<string, string> = {};
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const alerts = ctx.empty ? [] : ctx.db.alerts.filter((a) => a.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const page = paginate(alerts, paging);
    return json({ ...page, items: page.items.map(({ userId: _userId, ...alert }) => alert) });
  },

  "POST /me/alerts": async (ctx) => {
    const user = seeker(ctx);
    const { db } = ctx;
    const form = new FormCheck(asObject(await ctx.body()));
    const criteria = criteriaFromBody(db, form);
    const frequency = form.oneOf("frequency", ["instant", "daily", "weekly"] as const, "Давтамжаа сонгоно уу.");
    const channelsRaw = form.body.channels;
    const channels = Array.isArray(channelsRaw) ? channelsRaw.filter((c): c is "sms" | "email" => c === "sms" || c === "email") : [];
    if (channels.length === 0 || channels.length !== (channelsRaw as unknown[]).length) form.error("channels", "Мэдэгдэл авах сувгаа сонгоно уу.");
    form.done();
    const matches = filterJobs(db, db.jobs.filter((job) => job.status === "open"), {
      q: criteria!.q,
      location: criteria!.location ?? [],
      profession: criteria!.profession ?? [],
      level: criteria!.level ?? [],
      schedule: criteria!.schedule ?? [],
      quick: criteria!.quick ?? [],
      salaryMin: criteria!.salaryMin,
      salaryMax: criteria!.salaryMax,
      includeNegotiable: true,
      tab: "all",
    });
    const alert = { id: nextId(db, "alert"), userId: user.id, label: alertLabel(db, criteria!), criteria: criteria!, frequency: frequency!, channels: [...new Set(channels)], enabled: true, lastMatchCount: matches.length, createdAt: iso(ctx.now) };
    db.alerts.push(alert);
    const { userId: _userId, ...body } = alert;
    return json(body, 201);
  },

  "PATCH /me/alerts/{id}": async (ctx) => {
    const user = seeker(ctx);
    const alert = ctx.db.alerts.find((a) => a.id === ctx.params.id && a.userId === user.id);
    if (!alert) throw notFound("Мэдэгдэл олдсонгүй.");
    const form = new FormCheck(asObject(await ctx.body()));
    if (!form.has("enabled") && !form.has("frequency") && !form.has("channels")) form.error("enabled", "Өөрчлөх утгаа сонгоно уу.");
    if (form.has("enabled") && typeof form.body.enabled !== "boolean") form.error("enabled", MSG.choose);
    const frequency = form.oneOf("frequency", ["instant", "daily", "weekly"] as const, false);
    let channels: ("sms" | "email")[] | null = null;
    if (form.has("channels")) {
      const raw = form.body.channels;
      channels = Array.isArray(raw) ? raw.filter((c): c is "sms" | "email" => c === "sms" || c === "email") : [];
      if (channels.length === 0 || channels.length !== (raw as unknown[]).length) form.error("channels", "Мэдэгдэл авах сувгаа сонгоно уу.");
    }
    form.done();
    if (typeof form.body.enabled === "boolean") alert.enabled = form.body.enabled;
    if (frequency) alert.frequency = frequency;
    if (channels) alert.channels = [...new Set(channels)];
    const { userId: _userId, ...body } = alert;
    return json(body);
  },

  "DELETE /me/alerts/{id}": (ctx) => {
    const user = seeker(ctx);
    const index = ctx.db.alerts.findIndex((a) => a.id === ctx.params.id && a.userId === user.id);
    if (index < 0) throw notFound("Мэдэгдэл олдсонгүй.");
    ctx.db.alerts.splice(index, 1);
    return noContent();
  },

  "GET /me/notifications": (ctx) => {
    const user = requireUser(ctx);
    const fields: Record<string, string> = {};
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    const mine = ctx.db.notifications.filter((n) => n.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const page = paginate(ctx.empty ? [] : mine, paging);
    return json({ ...page, items: page.items.map(({ userId: _userId, ...n }) => n), unreadCount: ctx.empty ? 0 : mine.filter((n) => !n.read).length });
  },

  "POST /me/notifications/read": async (ctx) => {
    const user = requireUser(ctx);
    const form = new FormCheck(asObject(await ctx.body()));
    const all = form.bool("all");
    const ids = form.stringList("ids");
    if (!all && ids.length === 0) form.error("ids", "Мэдэгдэл сонгоно уу.");
    form.done();
    for (const n of ctx.db.notifications) {
      if (n.userId === user.id && (all || ids.includes(n.id))) n.read = true;
    }
    return json({ unreadCount: ctx.db.notifications.filter((n) => n.userId === user.id && !n.read).length });
  },

  "GET /me/offers": (ctx) => {
    const user = seeker(ctx);
    const fields: Record<string, string> = {};
    const paging = pageParams(ctx.query, fields);
    assertNoFieldErrors(fields);
    expireOffers(ctx.db, ctx.now);
    const offers = ctx.empty ? [] : ctx.db.offers.filter((o) => o.candidateId === user.candidateId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const page = paginate(offers, paging);
    return json({ ...page, items: page.items.map((o) => toOffer(ctx.db, o)) });
  },

  "POST /me/offers/{id}/propose": async (ctx) => {
    const user = seeker(ctx);
    const { db, now } = ctx;
    expireOffers(db, now);
    const offer = db.offers.find((o) => o.id === ctx.params.id && o.candidateId === user.candidateId);
    if (!offer) throw notFound("Санал олдсонгүй.");
    if (offer.status !== "new") throw conflict("Санал хаагдсан байна.");
    const form = new FormCheck(asObject(await ctx.body()));
    const slot = form.dateTime("slot", "Ярилцлагын цагаа сонгоно уу.");
    if (slot && Date.parse(slot) <= now) form.error("slot", "Ирээдүйн цаг сонгоно уу.");
    form.done();
    offer.candidateSlot = slot;
    notify(db, employerUserIds(db, offer.companyId), "offer_reschedule_requested", "Горилогч ярилцлагын өөр цаг санал болголоо.", "/employer/candidates", now);
    return json(toOffer(db, offer));
  },

  "POST /me/offers/{id}/accept": async (ctx) => {
    const user = seeker(ctx);
    const { db, now } = ctx;
    expireOffers(db, now);
    const offer = db.offers.find((o) => o.id === ctx.params.id && o.candidateId === user.candidateId);
    const form = new FormCheck(asObject(await ctx.body()));
    const slot = form.dateTime("slot", "Ярилцлагын цагаа сонгоно уу.");
    form.done();
    if (!offer) throw notFound("Санал олдсонгүй.");
    if (offer.status === "expired") throw conflict("Саналын хугацаа дууссан.");
    if (offer.status !== "new") throw conflict("Энэ саналд хариулсан байна.");
    const chosen = offer.proposedSlots.find((s) => Date.parse(s) === Date.parse(slot!));
    if (!chosen) throw fail(400, "VALIDATION_FAILED", undefined, { fields: { slot: "Санал болгосон цагаас сонгоно уу." } });
    offer.status = "accepted";
    offer.acceptedSlot = chosen;
    offer.respondedAt = iso(now);
    const profile = profileOf(db, user);
    notify(db, employerUserIds(db, offer.companyId), "offer_accepted", `${profile?.fullName ?? "[ОВОГ НЭР]"} таны саналыг хүлээн авлаа.`, "/employer/candidates", now);
    return json(toOffer(db, offer));
  },

  "POST /me/offers/{id}/decline": async (ctx) => {
    const user = seeker(ctx);
    const { db, now } = ctx;
    expireOffers(db, now);
    const offer = db.offers.find((o) => o.id === ctx.params.id && o.candidateId === user.candidateId);
    const form = new FormCheck(asObject((await ctx.body()) ?? {}));
    const reason = form.oneOf("reason", ["other_job", "salary_conditions", "location", "other"] as const, false);
    form.done();
    if (!offer) throw notFound("Санал олдсонгүй.");
    if (offer.status === "expired") throw conflict("Саналын хугацаа дууссан.");
    if (offer.status !== "new") throw conflict("Энэ саналд хариулсан байна.");
    offer.status = "declined";
    offer.declineReason = reason;
    offer.respondedAt = iso(now);
    notify(db, employerUserIds(db, offer.companyId), "offer_declined", "Горилогч таны саналаас татгалзлаа.", "/employer/candidates", now);
    return json(toOffer(db, offer));
  },
};
