/**
 * Хадгалалтын бичлэг → гэрээний (contracts/openapi.yaml) хэлбэр. Тоолуурыг (нээлттэй зар, өргөдөл)
 * энд тооцдог тул бичих үйлдлийн дараа шууд шинэчлэгдэнэ.
 */
import type {
  AdminDecided,
  AdminOrg,
  CandidateCard,
  CandidateDetail,
  CompanyDetail,
  CompanyRef,
  CompanySummary,
  EmployerApplication,
  EmployerJob,
  EmployerJobDetail,
  EmployerJobDraft,
  EmployerOrg,
  Job,
  JobDetail,
  JobRef,
  Me,
  Offer,
  Profile,
  SeekerApplication,
} from "@/lib/api/schema";
import type { MockApplication, MockCandidate, MockCompany, MockDb, MockJob, MockJobDraft, MockOffer, MockProfile, MockThread, MockUser } from "./db";

/** Өргөдөл, хадгалах боломжтой ба жагсаалт, төстэй зарт орох төлөв. */
export function isJobPublic(job: MockJob): boolean {
  return job.status === "open" || job.status === "closed";
}

/**
 * Дэлгэрэнгүй хуудсыг хэн ч үзэх боломжтой төлөв (D-006): `open`, `closed`, `paused`. Түр зогссон зарыг
 * гадны холбоосоор орсон хүн «Энэ зар түр зогссон» гэж харна (404 биш). Өргөдөл, хадгалах нь `isJobPublic`.
 */
export function isJobViewable(job: MockJob): boolean {
  return isJobPublic(job) || job.status === "paused";
}

export function openJobs(db: MockDb): MockJob[] {
  return db.jobs.filter((job) => job.status === "open");
}

export function companyById(db: MockDb, id: string): MockCompany {
  const company = db.companies.find((entry) => entry.id === id);
  if (!company) throw new Error(`mock: байгууллага олдсонгүй ${id}`);
  return company;
}

export function toCompanySummary(db: MockDb, company: MockCompany): CompanySummary {
  return {
    id: company.id,
    slug: company.slug,
    name: company.name,
    logoUrl: company.logoUrl,
    supporterSince: company.supporterSince,
    openJobsCount: db.jobs.filter((job) => job.companyId === company.id && job.status === "open").length,
    verified: company.verificationStatus === "verified",
    industry: company.industry,
  };
}

export function toCompanyRef(company: MockCompany): CompanyRef {
  return { id: company.id, slug: company.slug, name: company.name, logoUrl: company.logoUrl };
}

export function toCompanyDetail(db: MockDb, company: MockCompany, viewer?: MockUser | null): CompanyDetail {
  const detail: CompanyDetail = {
    ...toCompanySummary(db, company),
    location: company.location,
    employeeCount: company.employeeCount,
    sector: company.sector,
    description: company.description,
    address: company.address,
    website: company.website,
    avgResponseDays: company.avgResponseDays,
    jobs: openJobs(db)
      .filter((job) => job.companyId === company.id)
      .sort(byPostedDesc)
      .map((job) => toJob(db, job)),
  };
  if (viewer?.role === "seeker") {
    detail.viewer = { following: db.follows.some((f) => f.userId === viewer.id && f.companyId === company.id) };
  }
  return detail;
}

export function byPostedDesc(a: MockJob, b: MockJob): number {
  return (b.postedAt ?? b.createdAt).localeCompare(a.postedAt ?? a.createdAt);
}

function jobViewer(db: MockDb, job: MockJob, viewer?: MockUser | null): Job["viewer"] {
  if (viewer?.role !== "seeker") return undefined;
  return {
    saved: db.savedJobs.some((s) => s.userId === viewer.id && s.jobId === job.id),
    applied: db.applications.some((a) => a.jobId === job.id && a.candidateId === viewer.candidateId && a.status !== "withdrawn"),
  };
}

export function toJob(db: MockDb, job: MockJob, viewer?: MockUser | null): Job {
  const result: Job = {
    id: job.id,
    slug: job.slug,
    title: job.title,
    company: toCompanySummary(db, companyById(db, job.companyId)),
    salary: job.salary,
    location: job.location,
    profession: job.profession,
    level: job.level,
    schedule: job.schedule,
    workDays: job.workDays,
    workMode: job.workMode,
    tags: job.tags,
    urgent: job.urgent,
    isNew: job.isNew,
    status: job.status,
    closeReason: job.closeReason,
    postedAt: job.postedAt,
    expiresAt: job.expiresAt,
  };
  const v = jobViewer(db, job, viewer);
  if (v) result.viewer = v;
  return result;
}

export function toJobDetail(db: MockDb, job: MockJob, viewer?: MockUser | null): JobDetail {
  return {
    ...toJob(db, job, viewer),
    headcount: job.headcount,
    experience: job.experience,
    startTiming: job.startTiming,
    salesChannel: job.salesChannel,
    products: job.products,
    serviceArea: job.serviceArea,
    workHours: job.workHours,
    bonus: job.bonus,
    duties: job.duties,
    requirements: job.requirements,
    allowances: job.allowances,
    benefits: job.benefits,
    requiresCar: job.requiresCar,
  };
}

export function applicationCount(db: MockDb, jobId: string): number {
  return db.applications.filter((a) => a.jobId === jobId && a.status !== "withdrawn").length;
}

export function toEmployerJobDetail(db: MockDb, job: MockJob): EmployerJobDetail {
  return {
    ...toJobDetail(db, job),
    orderCode: job.orderCode,
    viewCount: job.viewCount,
    applicationCount: applicationCount(db, job.id),
    rejectReason: job.rejectReason,
    resubmittable: job.status === "rejected" ? job.resubmittable !== false : null,
    createdAt: job.createdAt,
  };
}

export function toEmployerJob(db: MockDb, job: MockJob): EmployerJob {
  return {
    id: job.id,
    slug: job.slug,
    orderCode: job.orderCode,
    title: job.title,
    location: job.location,
    status: job.status,
    closeReason: job.closeReason,
    rejectReason: job.rejectReason,
    resubmittable: job.status === "rejected" ? job.resubmittable !== false : null,
    viewCount: job.viewCount,
    applicationCount: applicationCount(db, job.id),
    publishedAt: job.postedAt,
    expiresAt: job.expiresAt,
    createdAt: job.createdAt,
  };
}

export function toJobRef(job: MockJob): JobRef {
  return { id: job.id, slug: job.slug, title: job.title, status: job.status };
}

export function toEmployerOrg(company: MockCompany): EmployerOrg {
  return {
    id: company.id,
    slug: company.slug,
    name: company.name,
    registerNumber: company.registerNumber,
    industry: company.industry,
    employeeCount: company.employeeCount,
    description: company.description,
    logoUrl: company.logoUrl,
    contactName: company.contactName,
    contactPosition: company.contactPosition,
    phone: company.phone,
    email: company.email,
    verificationStatus: company.verificationStatus,
    supporterSince: company.supporterSince,
    marketingConsent: company.marketingConsent,
    contract: { contractCode: company.contract.contractCode, acceptedAt: company.contract.acceptedAt, acceptedBy: company.contract.acceptedBy ?? null },
    poolAccess: company.poolAccess,
    billing: company.billing,
    createdAt: company.createdAt,
  };
}

export function toAdminOrg(db: MockDb, company: MockCompany): AdminOrg {
  return {
    ...toEmployerOrg(company),
    checklist: company.checklist,
    note: company.note,
    rejectReason: company.rejectReason,
    pendingJobsCount: db.jobs.filter((job) => job.companyId === company.id && job.status === "pending").length,
    waitingSince: company.waitingSince,
    decided: orgDecided(db, company),
  };
}

/** Fixture-ийн баталгаажсан байгууллагад тэмдэглэл байхгүй тул бүртгүүлсэн цагийг хэрэглэнэ. */
export function orgDecided(db: MockDb, company: MockCompany): AdminDecided | null {
  if (company.verificationStatus === "pending") return null;
  return db.adminLog[`org:${company.id}`]?.decided ?? { by: "[ОВОГ НЭР]", at: company.createdAt };
}

export function toCandidateCard(candidate: MockCandidate): CandidateCard {
  return {
    id: candidate.id,
    profileType: candidate.profileType,
    desiredOccupations: candidate.desiredOccupations,
    experience: candidate.experience,
    location: candidate.location,
    startTiming: candidate.startTiming,
    highlights: candidate.highlights,
    matchScore: candidate.matchScore,
  };
}

/**
 * Нэр, утас, CV нь горилогч тухайн байгууллагад өргөдөл илгээсэн эсвэл санал хүлээн авсан үед л харагдана
 * (Emp-Pool «Нэр, холбоо барих мэдээлэл санал илгээж, горилогч зөвшөөрсний дараа харагдана.»).
 */
export function toCandidateDetail(db: MockDb, candidate: MockCandidate, companyId: string): CandidateDetail {
  const companyJobIds = new Set(db.jobs.filter((job) => job.companyId === companyId).map((job) => job.id));
  const applied = db.applications.some((a) => a.candidateId === candidate.id && companyJobIds.has(a.jobId) && a.status !== "withdrawn");
  const offer = db.offers.filter((o) => o.candidateId === candidate.id && o.companyId === companyId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const contactVisible = applied || offer?.status === "accepted";
  return {
    ...toCandidateCard(candidate),
    contactVisible,
    name: contactVisible ? candidate.name : null,
    phone: contactVisible ? candidate.phone : null,
    lastPosition: candidate.lastPosition,
    salesChannels: candidate.salesChannels,
    products: candidate.products,
    salaryExpectation: candidate.salaryExpectation,
    education: candidate.education,
    driverLicense: candidate.driverLicense,
    cv: contactVisible ? candidate.cv : null,
    offer: offer ? { id: offer.id, status: offer.status } : null,
  };
}

export function jobById(db: MockDb, id: string): MockJob | undefined {
  return db.jobs.find((job) => job.id === id);
}

export function toSeekerApplication(db: MockDb, application: MockApplication): SeekerApplication {
  const job = jobById(db, application.jobId)!;
  return {
    id: application.id,
    job: toJobRef(job),
    company: toCompanyRef(companyById(db, job.companyId)),
    status: application.status,
    appliedAt: application.appliedAt,
    seenAt: application.seenAt,
    interview: application.interview,
    message: application.message,
  };
}

export function toEmployerApplication(db: MockDb, application: MockApplication, companyId: string): EmployerApplication {
  const job = jobById(db, application.jobId)!;
  const candidate = db.candidates.find((c) => c.id === application.candidateId)!;
  return {
    id: application.id,
    status: application.status,
    job: { id: job.id, title: job.title },
    candidate: toCandidateDetail(db, candidate, companyId),
    matchScore: application.matchScore,
    isNew: application.status === "new",
    createdAt: application.appliedAt,
    interview: application.interview,
    employerNote: application.employerNote,
    message: application.message,
  };
}

export function toOffer(db: MockDb, offer: MockOffer): Offer {
  const job = offer.jobId ? jobById(db, offer.jobId) : undefined;
  return {
    id: offer.id,
    status: offer.status,
    company: toCompanyRef(companyById(db, offer.companyId)),
    job: job ? toJobRef(job) : null,
    candidateId: offer.candidateId,
    message: offer.message,
    interviewFormat: offer.interviewFormat,
    address: offer.address,
    proposedSlots: offer.proposedSlots,
    respondBy: offer.respondBy,
    acceptedSlot: offer.acceptedSlot,
    candidateSlot: offer.candidateSlot,
    declineReason: offer.declineReason,
    createdAt: offer.createdAt,
    respondedAt: offer.respondedAt,
  };
}

export function toProfile(profile: MockProfile): Profile {
  const { userId: _userId, matchJobIds: _matchJobIds, ...rest } = profile;
  return rest;
}

/** «Танд тохирох зар»: хүссэн ажил эсвэл байршил таарсан нээлттэй зар. */
/** «Танд тохирох зар». Mock: fixture-ийн `matchJobIds` (backend-ийн тооцоо), эс бөгөөс мэргэжил эсвэл байршлаар. */
export function matchingJobs(db: MockDb, profile: MockProfile | undefined): MockJob[] {
  if (!profile) return [];
  const open = openJobs(db);
  if (profile.matchJobIds) {
    return profile.matchJobIds.map((id) => open.find((job) => job.id === id)).filter((job): job is MockJob => Boolean(job));
  }
  return open.filter((job) => job.profession.id === profile.desiredJob.id || job.location.id === profile.location.id);
}

/** Ноорог → «Ажлын зарууд» хүснэгтийн мөр. */
export function toEmployerDraftRow(db: MockDb, draft: MockJobDraft): EmployerJob {
  const locationId = typeof draft.form.locationId === "string" ? draft.form.locationId : null;
  return {
    id: draft.id,
    slug: null,
    orderCode: "ЗХ-[КОД]",
    title: draft.title,
    location: db.taxonomies.locations.find((item) => item.id === locationId) ?? null,
    status: "draft",
    closeReason: null,
    rejectReason: null,
    resubmittable: null,
    viewCount: 0,
    applicationCount: 0,
    publishedAt: null,
    expiresAt: null,
    createdAt: draft.createdAt,
  };
}

export function toEmployerJobDraft(draft: MockJobDraft): EmployerJobDraft {
  return { id: draft.id, status: "draft", title: draft.title, form: draft.form, createdAt: draft.createdAt, updatedAt: draft.updatedAt };
}

export function toMe(db: MockDb, user: MockUser): Me {
  const unread = db.notifications.filter((n) => n.userId === user.id && !n.read).length;
  const base = { id: user.id, role: user.role, phoneMasked: user.phoneMasked };
  if (user.role === "seeker") {
    const profile = db.profiles.find((p) => p.userId === user.id);
    return {
      ...base,
      name: profile?.fullName ?? user.name,
      profileKind: profile?.kind ?? null,
      org: null,
      counts: {
        notificationsUnread: unread,
        matches: matchingJobs(db, profile).length,
        offersNew: db.offers.filter((o) => o.candidateId === user.candidateId && o.status === "new").length,
        applications: db.applications.filter((a) => a.candidateId === user.candidateId).length,
        saved: db.savedJobs.filter((s) => s.userId === user.id).length,
        alerts: db.alerts.filter((a) => a.userId === user.id).length,
      },
    };
  }
  if (user.role === "employer" && user.companyId) {
    const company = companyById(db, user.companyId);
    const jobIds = new Set(db.jobs.filter((job) => job.companyId === company.id).map((job) => job.id));
    const thread = db.threads.find((t) => t.companyId === company.id);
    return {
      ...base,
      name: user.name,
      profileKind: null,
      org: {
        id: company.id,
        name: company.name,
        registerNumber: company.registerNumber,
        logoUrl: company.logoUrl,
        verificationStatus: company.verificationStatus,
      },
      counts: {
        notificationsUnread: unread,
        jobs: jobIds.size,
        applicationsNew: db.applications.filter((a) => jobIds.has(a.jobId) && a.status === "new").length,
        messagesUnread: unreadMessages(thread),
      },
    };
  }
  return {
    ...base,
    name: user.name,
    profileKind: null,
    org: null,
    counts: { notificationsUnread: unread },
  };
}

/** Зуучлалын ажилтны уншаагүй мессеж: сүүлд уншсан эсвэл өөрөө бичсэнээс хойших. */
export function unreadMessages(thread: MockThread | undefined): number {
  if (!thread) return 0;
  const written = thread.messages.filter((m) => m.sender === "employer").map((m) => m.createdAt);
  const since = [thread.employerReadAt ?? "", ...written].sort().at(-1)!;
  return thread.messages.filter((m) => m.sender === "staff" && m.createdAt > since).length;
}
