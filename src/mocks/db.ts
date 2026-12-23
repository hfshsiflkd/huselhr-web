/**
 * Mock-ийн санах ойн өгөгдөл (зөвхөн development, preview, staging). Fixture-ийг хуулж ачаална, бичих
 * үйлдлүүд энд хадгалагдана (сервер дахин асахад анхны төлөвт буцна).
 *
 * Огноо: fixture-ийг artboard-ын «өнөөдөр» (2026-12-17, Улаанбаатар) дээр бичсэн. Ачаалахдаа бүх огноог
 * бүтэн өдрөөр өнөөдөр рүү шилжүүлнэ: «Өнөөдөр», «29 хоног» гэх мэт харьцангуй утга хэвээр харагдана.
 */
import type {
  AdminDecided,
  AdminSpecialRequest,
  Alert,
  CandidateDetail,
  CvFile,
  EmployerJobDetail,
  Message,
  Notification,
  Offer,
  Profile,
  Taxonomies,
  TaxonomyItem,
} from "@/lib/api/schema";
import alertsJson from "./fixtures/alerts.json";
import applicationsJson from "./fixtures/applications.json";
import candidatesJson from "./fixtures/candidates.json";
import companiesJson from "./fixtures/companies.json";
import employerStatsJson from "./fixtures/employer-stats.json";
import jobDraftsJson from "./fixtures/job-drafts.json";
import jobsJson from "./fixtures/jobs.json";
import messagesJson from "./fixtures/messages.json";
import notificationsJson from "./fixtures/notifications.json";
import offersJson from "./fixtures/offers.json";
import profilesJson from "./fixtures/profiles.json";
import reportsJson from "./fixtures/reports.json";
import savedJson from "./fixtures/saved.json";
import specialRequestsJson from "./fixtures/special-requests.json";
import taxonomiesJson from "./fixtures/taxonomies.json";
import usersJson from "./fixtures/users.json";

/** Fixture-ийн «өнөөдөр» (Улаанбаатар). */
export const FIXTURE_TODAY = "2026-12-17";

// ---------- Хадгалалтын төрлүүд (гэрээний хэлбэр + холбоосын id) ----------

export interface MockCompany {
  id: string;
  slug: string;
  name: string;
  registerNumber: string;
  logoUrl: string | null;
  industry: TaxonomyItem;
  employeeCount: TaxonomyItem | null;
  location: TaxonomyItem | null;
  sector: string | null;
  description: string | null;
  address: string | null;
  website: string | null;
  avgResponseDays: { min: number; max: number } | null;
  supporterSince: number | null;
  /** Mock: Нүүрний «Онцлох ажил олгогч»-ийн дараалал (backend шийднэ). */
  featuredRank: number | null;
  verificationStatus: "pending" | "verified" | "rejected";
  contactName: string;
  contactPosition: string;
  phone: string;
  email: string;
  marketingConsent: boolean;
  contract: { contractCode: string; acceptedAt: string; acceptedBy?: string | null };
  poolAccess: { active: boolean; until: string | null };
  billing: { invoiceEmail: string | null; freePeriod: boolean };
  createdAt: string;
  checklist: { registryMatch: boolean; phoneConfirmed: boolean; hiringNeedConfirmed: boolean };
  note: string | null;
  rejectReason: string | null;
  waitingSince: string | null;
}

/** Зар: EmployerJobDetail + эзэн байгууллага, шуурхай шүүлт, буцаалтын төрөл. `company`-г хариунд нэмнэ. */
export type MockJob = Omit<EmployerJobDetail, "company" | "applicationCount" | "viewer"> & {
  companyId: string;
  quick: string[];
  resubmittable: boolean | null;
};

export interface MockUser {
  id: string;
  role: "seeker" | "employer" | "admin";
  name: string | null;
  phoneMasked: string;
  /** Mock нэвтрэлтэд оруулсан дугаар (fixture хэрэглэгчид null). */
  loginPhone: string | null;
  companyId: string | null;
  candidateId: string | null;
}

/** `matchJobIds`: mock-д backend-ийн тооцсон «Танд тохирох зар» (байхгүй бол мэргэжил, байршлаар). */
export type MockProfile = Profile & { userId: string; matchJobIds?: string[] };

/** Ажил олгогчийн ноорог зар (Emp-Post «Ноорог хадгалах»). Нийтийн жагсаалт, админы дараалалд орохгүй. */
export interface MockJobDraft {
  id: string;
  companyId: string;
  title: string;
  form: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export type MockCandidate = Omit<CandidateDetail, "contactVisible" | "offer"> & {
  professionIds: string[];
  poolVisible: boolean;
};

export interface MockApplication {
  id: string;
  jobId: string;
  candidateId: string;
  status: "new" | "seen" | "interview" | "selected" | "rejected" | "withdrawn";
  appliedAt: string;
  seenAt: string | null;
  interview: { at: string; format: "inPerson" | "online"; address: string | null } | null;
  message: string | null;
  matchScore: number | null;
  employerNote: string | null;
}

export type MockOffer = Omit<Offer, "company" | "job"> & { companyId: string; jobId: string | null };
export type MockAlert = Alert & { userId: string };
export type MockNotification = Notification & { userId: string };

export interface MockThread {
  id: string;
  companyId: string | null;
  seekerUserId: string | null;
  subject: string;
  status: "unanswered" | "answered" | "resolved";
  messages: Message[];
  /** Ажил олгогч сүүлд нээж уншсан цаг. Байхгүй бол сүүлийн өөрийн мессежээс хойших нь уншаагүй. */
  employerReadAt?: string;
}

export interface MockReportCase {
  id: string;
  jobId: string;
  status: "new" | "resolved";
  decision: "close_job_suspend_org" | "warn_employer" | "dismiss" | null;
  replyToReporters: string | null;
  reports: {
    id: string;
    reason: "payment_demand" | "fake" | "discrimination" | "other";
    details: string | null;
    createdAt: string;
    reporterRole: "seeker" | "employer" | "guest";
  }[];
}

export interface MockEmployerStats {
  companyId: string;
  avgResponseDays: number | null;
  dailyViews: { date: string; views: number }[];
  hireCheckJobId: string | null;
  hireCheckDaysActive: number;
}

export interface MockOtp {
  code: string;
  expiresAt: number;
  resendAt: number;
  attemptsLeft: number;
  lockedUntil: number | null;
  maskedPhone: string;
}

export interface MockAdminLog {
  assigneeId?: string | null;
  decided?: AdminDecided;
}

export interface MockDb {
  /** Шилжүүлсэн өдрийн тоо (тестэд). */
  shiftDays: number;
  taxonomies: Taxonomies;
  companies: MockCompany[];
  jobs: MockJob[];
  jobDrafts: MockJobDraft[];
  users: MockUser[];
  profiles: MockProfile[];
  candidates: MockCandidate[];
  applications: MockApplication[];
  offers: MockOffer[];
  savedJobs: { userId: string; jobId: string; savedAt: string }[];
  follows: { userId: string; companyId: string; followedAt: string }[];
  alerts: MockAlert[];
  notifications: MockNotification[];
  threads: MockThread[];
  reports: MockReportCase[];
  specialRequests: Omit<AdminSpecialRequest, "decided">[];
  employerStats: MockEmployerStats[];
  cvFiles: {userId:string; file:CvFile}[];
  /** Админы хуваарилалт, шийдвэрийн тэмдэглэл. Түлхүүр: `org:company-8`, `job:1010`, `report:…`, `message:…`, `special:…`. */
  adminLog: Record<string, MockAdminLog>;
  feedback: { id: string; topicId: string; phone: string; message: string; createdAt: string }[];
  otp: Map<string, MockOtp>;
  sessions: Map<string, { userId: string; expiresAt: number }>;
  seq: number;
}

// ---------- Огноо шилжүүлэх ----------

const DAY_MS = 86_400_000;
const UB_OFFSET_MS = 8 * 3_600_000;
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, "0");

/** ms → `2026-12-17T10:00:00+08:00` (Улаанбаатарын цагаар). */
export function toUbIso(ms: number): string {
  const t = new Date(ms + UB_OFFSET_MS);
  return (
    `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}` +
    `T${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:${pad(t.getUTCSeconds())}+08:00`
  );
}

function ubDayIndex(ms: number): number {
  return Math.floor((ms + UB_OFFSET_MS) / DAY_MS);
}

function shiftValue(value: unknown, shiftMs: number): unknown {
  if (typeof value === "string") {
    if (DATE_TIME.test(value)) return toUbIso(Date.parse(value) + shiftMs);
    if (DATE_ONLY.test(value)) return toUbIso(Date.parse(`${value}T12:00:00+08:00`) + shiftMs).slice(0, 10);
    return value;
  }
  if (Array.isArray(value)) return value.map((item) => shiftValue(item, shiftMs));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shiftValue(item, shiftMs)]));
  }
  return value;
}

/** Fixture-ийн гүн хуулбар, огноог `shiftDays` өдрөөр шилжүүлсэн. */
function load<T>(data: unknown, shiftDays: number): T {
  return shiftValue(structuredClone(data), shiftDays * DAY_MS) as T;
}

export function createMockDb(now: number = Date.now()): MockDb {
  const shiftDays = ubDayIndex(now) - ubDayIndex(Date.parse(`${FIXTURE_TODAY}T12:00:00+08:00`));
  const saved = load<{ jobs: MockDb["savedJobs"]; follows: MockDb["follows"] }>(savedJson, shiftDays);
  return {
    shiftDays,
    taxonomies: structuredClone(taxonomiesJson) as Taxonomies,
    companies: load(companiesJson, shiftDays),
    jobs: load(jobsJson, shiftDays),
    jobDrafts: load(jobDraftsJson, shiftDays),
    users: load(usersJson, shiftDays),
    profiles: load(profilesJson, shiftDays),
    candidates: load(candidatesJson, shiftDays),
    applications: load(applicationsJson, shiftDays),
    offers: load(offersJson, shiftDays),
    savedJobs: saved.jobs,
    follows: saved.follows,
    alerts: load(alertsJson, shiftDays),
    notifications: load(notificationsJson, shiftDays),
    threads: load(messagesJson, shiftDays),
    reports: load(reportsJson, shiftDays),
    specialRequests: load(specialRequestsJson, shiftDays),
    employerStats: load(employerStatsJson, shiftDays),
    cvFiles: [],
    adminLog: { "job:1025": { assigneeId: "admin-1" }, "org:company-9": { assigneeId: "admin-1" }, "message:thread-1": { assigneeId: "admin-1" } },
    feedback: [],
    otp: new Map(),
    sessions: new Map(),
    seq: 1,
  };
}

const globalStore = globalThis as typeof globalThis & { __hrMockDb?: MockDb };

/** Нэг процесст нэг төлөв (dev-ийн HMR-д ч хадгалагдана). */
export function getDb(): MockDb {
  globalStore.__hrMockDb ??= createMockDb();
  return globalStore.__hrMockDb;
}

/** Тестэд: анхны төлөвт буцаана (`now` өгвөл тухайн өдөр рүү шилжүүлнэ). */
export function resetMockDb(now?: number): MockDb {
  globalStore.__hrMockDb = createMockDb(now);
  return globalStore.__hrMockDb;
}

/** Шинэ зарын id (зар ба ноорог нэг дугаарлалттай). */
export function nextJobId(db: MockDb): string {
  const max = Math.max(1000, ...db.jobs.map((job) => Number(job.id)), ...db.jobDrafts.map((draft) => Number(draft.id)));
  return String(max + 1);
}

/** Шинэ id (`prefix-<n>`). */
export function nextId(db: MockDb, prefix: string): string {
  db.seq += 1;
  return `${prefix}-${Date.now().toString(36)}${db.seq}`;
}
