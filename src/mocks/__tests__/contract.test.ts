// @vitest-environment node
/**
 * Гэрээний тест: mock-ийн бүх 60 үйлдлийн хариу (амжилт ба алдаа) contracts/openapi.yaml-ийн схемд таарна.
 * `call()` хариу бүрийг гэрээгээр шалгадаг тул энд зөвхөн статус ба гол утгыг шалгана.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { API_OPERATIONS } from "@/lib/api/groups";
import { getDb, resetMockDb } from "../db";
import { peekOtpCode } from "../handlers/auth";
import { call, covered, loginAs } from "./contract-helpers";

const future = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

const PROFILE = {
  kind: "quick",
  fullName: "[ОВОГ НЭР]",
  phone: "99112233",
  locationId: "bayanzurkh",
  desiredJobId: "sales-rep",
  experienceId: "none",
  driverLicenseId: "none",
  scheduleId: "full-time",
  consentAccepted: true,
};

const JOB = {
  title: "Худалдааны төлөөлөгч",
  professionId: "sales-rep",
  levelId: "executor",
  headcount: 2,
  locationId: "bayanzurkh",
  startTimingId: "urgent",
  urgent: true,
  requiresCar: false,
  salary: { min: 2_000_000, max: 2_500_000, negotiable: false, period: "month" },
  scheduleId: "full-time",
  workDaysId: "d5",
  workModeId: "field",
  duties: ["Харилцагчдаар үйлчлэх"],
  termsAccepted: true,
};

const ORG = { industryId: "food", employeeCountId: "10-49", contactName: "[ОВОГ НЭР]", contactPosition: "Захирал", phone: "99112233", email: "info@example.com" };

let seeker: string;
let employer: string;
let admin: string;

beforeEach(() => {
  resetMockDb();
  seeker = loginAs("seeker-1");
  employer = loginAs("employer-1");
  admin = loginAs("admin-1");
});

describe("нийтийн", () => {
  it("ангилал, зарын жагсаалт, дэлгэрэнгүй", async () => {
    expect((await call("GET", "/taxonomies")).status).toBe(200);
    const list = await call<{ items: unknown[]; total: number; pageSize: number }>("GET", "/jobs?page=1");
    expect(list.status).toBe(200);
    expect(list.data.items).toHaveLength(8);
    expect((await call("GET", "/jobs?pageSize=0")).status).toBe(400);
    expect((await call("GET", "/jobs/1001")).status).toBe(200);
    expect((await call("GET", "/jobs/1001", { cookie: seeker })).data).toMatchObject({ viewer: { saved: true, applied: true } });
    expect((await call("GET", "/jobs/9999")).status).toBe(404);
    expect((await call("GET", "/jobs/1010")).status).toBe(404);
    expect((await call("GET", "/jobs/1010", { cookie: employer })).status).toBe(200);
    expect((await call("GET", "/jobs/1001/similar")).status).toBe(200);
  });

  it("зар мэдээлэх, өргөдөл илгээх", async () => {
    expect((await call("POST", "/jobs/1001/reports", { body: { reason: "fake" } })).status).toBe(201);
    const invalid = await call("POST", "/jobs/1001/reports", { body: {} });
    expect(invalid.status).toBe(400);
    expect(invalid.data).toMatchObject({ fields: { reason: "Шалтгаанаа сонгоно уу." } });
    expect((await call("POST", "/jobs/1003/applications", { body: {} })).status).toBe(401);
    expect((await call("POST", "/jobs/1003/applications", { body: {}, cookie: employer })).status).toBe(403);
    expect((await call("POST", "/jobs/1003/applications", { body: { message: "Сайн байна уу" }, cookie: seeker })).status).toBe(201);
    expect((await call("POST", "/jobs/1001/applications", { body: {}, cookie: seeker })).status).toBe(409);
    expect((await call("POST", "/jobs/9999/applications", { body: {}, cookie: seeker })).status).toBe(404);
    expect((await call("POST", "/jobs/1003/applications", { body: { message: "x".repeat(501) }, cookie: seeker })).status).toBe(400);
  });

  it("байгууллага", async () => {
    expect((await call("GET", "/companies/featured")).status).toBe(200);
    const company = await call<{ logoUrl: string | null }>("GET", "/companies/baiguullaga-5");
    expect(company.status).toBe(200);
    expect(company.data.logoUrl).toBeNull();
    expect((await call("GET", "/companies/baiguullaga-7")).status).toBe(404);
  });
});

describe("нэвтрэлт", () => {
  it("OTP, session, гарах", async () => {
    expect((await call("POST", "/auth/otp/request", { body: { audience: "seeker", phone: "123" } })).status).toBe(400);
    expect((await call("POST", "/auth/otp/request", { body: { audience: "employer", registerNumber: "0000000" } })).status).toBe(404);
    expect((await call("POST", "/auth/otp/request", { body: { audience: "seeker", phone: "99112233" } })).status).toBe(200);
    expect((await call("POST", "/auth/otp/verify", { body: { audience: "seeker", phone: "99112233", code: "12" } })).status).toBe(400);
    expect((await call("POST", "/auth/otp/verify", { body: { audience: "seeker", phone: "88112233", code: "123456" } })).status).toBe(410);
    const code = peekOtpCode(getDb(), "seeker", "99112233")!;
    const verified = await call<{ isNewUser: boolean }>("POST", "/auth/otp/verify", { body: { audience: "seeker", phone: "99112233", code } });
    expect(verified.status).toBe(200);
    expect(verified.headers.get("set-cookie")).toMatch(/^hr_session=[^;]+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=604800$/);
    expect((await call("GET", "/me")).status).toBe(401);
    expect((await call("GET", "/me", { cookie: seeker })).status).toBe(200);
    expect((await call("GET", "/me", { cookie: employer })).data).toMatchObject({ role: "employer", org: { id: "company-1" } });
    expect((await call("GET", "/me", { cookie: admin })).data).toMatchObject({ role: "admin" });
    expect((await call("POST", "/auth/logout", { cookie: seeker })).status).toBe(204);
    expect((await call("GET", "/me", { cookie: seeker })).status).toBe(401);
  });
});

describe("горилогч", () => {
  it("анкет", async () => {
    expect((await call("GET", "/me/profile", { cookie: seeker })).status).toBe(200);
    expect((await call("GET", "/me/profile", { cookie: employer })).status).toBe(403);
    expect((await call("PUT", "/me/profile", { body: PROFILE, cookie: seeker })).status).toBe(200);
    const invalid = await call("PUT", "/me/profile", { body: { ...PROFILE, kind: "full", phone: "12" }, cookie: seeker });
    expect(invalid.status).toBe(400);
    expect(invalid.data).toMatchObject({ fields: { phone: "Утасны дугаар 8 оронтой байна.", birthYear: "Төрсөн оноо оруулна уу." } });
    expect((await call("PATCH", "/me/profile/status", { body: { action: "extend" }, cookie: seeker })).status).toBe(200);
    expect((await call("PATCH", "/me/profile/status", { body: { action: "x" }, cookie: seeker })).status).toBe(400);
    expect((await call("DELETE", "/me/profile", { cookie: seeker })).status).toBe(204);
    expect((await call("GET", "/me/profile", { cookie: seeker })).status).toBe(404);
    expect((await call("PATCH", "/me/profile/status", { body: { action: "activate" }, cookie: seeker })).status).toBe(404);
  });

  it("өргөдөл", async () => {
    const list = await call<{ counts: { all: number } }>("GET", "/me/applications", { cookie: seeker });
    expect(list.data.counts.all).toBe(4);
    expect((await call("GET", "/me/applications", { cookie: employer })).status).toBe(403);
    expect((await call("DELETE", "/me/applications/app-13", { cookie: seeker })).status).toBe(204);
    expect((await call("DELETE", "/me/applications/app-15", { cookie: seeker })).status).toBe(409);
    expect((await call("DELETE", "/me/applications/app-2", { cookie: seeker })).status).toBe(404);
  });

  it("хадгалсан, дагасан", async () => {
    expect((await call("GET", "/me/saved", { cookie: seeker })).status).toBe(200);
    expect((await call("PUT", "/me/saved/1005", { cookie: seeker })).status).toBe(204);
    expect((await call("PUT", "/me/saved/9999", { cookie: seeker })).status).toBe(404);
    expect((await call("DELETE", "/me/saved/1005", { cookie: seeker })).status).toBe(204);
    expect((await call("GET", "/me/follows", { cookie: seeker })).status).toBe(200);
    expect((await call("PUT", "/me/follows/company-2", { cookie: seeker })).status).toBe(204);
    expect((await call("PUT", "/me/follows/company-7", { cookie: seeker })).status).toBe(404);
    expect((await call("DELETE", "/me/follows/company-2", { cookie: seeker })).status).toBe(204);
    expect((await call("GET", "/me/saved")).status).toBe(401);
  });

  it("хайлтын мэдэгдэл, мэдэгдэл", async () => {
    expect((await call("GET", "/me/alerts", { cookie: seeker })).status).toBe(200);
    const created = await call<{ label: string }>("POST", "/me/alerts", {
      body: { criteria: { profession: ["sales-rep"], location: ["bayanzurkh"] }, frequency: "daily", channels: ["sms"] },
      cookie: seeker,
    });
    expect(created.status).toBe(201);
    expect(created.data.label).toBe("Худалдааны төлөөлөгч · Баянзүрх дүүрэг");
    expect((await call("POST", "/me/alerts", { body: { criteria: {}, frequency: "daily", channels: [] }, cookie: seeker })).status).toBe(400);
    expect((await call("DELETE", "/me/alerts/alert-1", { cookie: seeker })).status).toBe(204);
    expect((await call("DELETE", "/me/alerts/alert-1", { cookie: seeker })).status).toBe(404);
    const notes = await call<{ unreadCount: number }>("GET", "/me/notifications", { cookie: seeker });
    expect(notes.data.unreadCount).toBe(2);
    expect((await call("POST", "/me/notifications/read", { body: {}, cookie: seeker })).status).toBe(400);
    expect((await call("POST", "/me/notifications/read", { body: { all: true }, cookie: seeker })).data).toEqual({ unreadCount: 0 });
  });

  it("санал", async () => {
    const offers = await call<{ items: { id: string; proposedSlots: string[] }[] }>("GET", "/me/offers", { cookie: seeker });
    expect(offers.data.items).toHaveLength(2);
    const offer = offers.data.items.find((item) => item.id === "offer-1")!;
    expect((await call("POST", "/me/offers/offer-1/accept", { body: { slot: future(30) }, cookie: seeker })).status).toBe(400);
    expect((await call("POST", "/me/offers/offer-1/accept", { body: { slot: offer.proposedSlots[0] }, cookie: seeker })).status).toBe(200);
    expect((await call("POST", "/me/offers/offer-1/accept", { body: { slot: offer.proposedSlots[0] }, cookie: seeker })).status).toBe(409);
    expect((await call("POST", "/me/offers/offer-1/decline", { body: {}, cookie: seeker })).status).toBe(409);
    expect((await call("POST", "/me/offers/offer-9/decline", { body: {}, cookie: seeker })).status).toBe(404);
    resetMockDb();
    seeker = loginAs("seeker-1");
    expect((await call("POST", "/me/offers/offer-1/decline", { body: { reason: "location" }, cookie: seeker })).status).toBe(200);
  });
});

describe("ажил олгогч", () => {
  it("бүртгэл, байгууллага", async () => {
    const registration = { name: "[БАЙГУУЛЛАГЫН НЭР]", registerNumber: "7654321", industryId: "food", contactName: "[ОВОГ НЭР]", contactPosition: "Захирал", phone: "99112233", email: "info@example.com", contractAccepted: true };
    const created = await call<{ verificationStatus: string }>("POST", "/employers", { body: registration });
    expect(created.status).toBe(201);
    expect(created.data.verificationStatus).toBe("pending");
    expect((await call("POST", "/employers", { body: registration })).status).toBe(409);
    const invalid = await call("POST", "/employers", { body: { ...registration, contractAccepted: false, registerNumber: "12" } });
    expect(invalid.data).toMatchObject({ fields: { contractAccepted: "Нөхцөлийг зөвшөөрнө үү.", registerNumber: "Регистрийн дугаар 7 оронтой байна." } });
    expect((await call("GET", "/employer/org", { cookie: employer })).status).toBe(200);
    expect((await call("GET", "/employer/org", { cookie: seeker })).status).toBe(403);
    expect((await call("PUT", "/employer/org", { body: ORG, cookie: employer })).status).toBe(200);
    expect((await call("PUT", "/employer/org", { body: { ...ORG, email: "буруу" }, cookie: employer })).status).toBe(400);
  });

  it("зар", async () => {
    const list = await call<{ counts: Record<string, number> }>("GET", "/employer/jobs", { cookie: employer });
    expect(list.data.counts).toEqual({ all: 6, open: 3, pending: 1, paused: 0, closed: 1, rejected: 1 });
    expect((await call("GET", "/employer/jobs?status=draft", { cookie: employer })).status).toBe(400);
    const created = await call<{ status: string }>("POST", "/employer/jobs", { body: JOB, cookie: employer });
    expect(created.status).toBe(201);
    expect(created.data.status).toBe("pending");
    const invalid = await call("POST", "/employer/jobs", { body: { ...JOB, levelId: undefined, duties: [], termsAccepted: false }, cookie: employer });
    expect(invalid.data).toMatchObject({ fields: { levelId: "Түвшнээ сонгоно уу.", duties: "Гүйцэтгэх үүргийг бичнэ үү.", termsAccepted: "Нөхцөлийг зөвшөөрнө үү." } });
    expect((await call("GET", "/employer/jobs/1001", { cookie: employer })).status).toBe(200);
    expect((await call("GET", "/employer/jobs/1002", { cookie: employer })).status).toBe(403);
    expect((await call("GET", "/employer/jobs/9999", { cookie: employer })).status).toBe(404);
    expect((await call("PUT", "/employer/jobs/1001", { body: JOB, cookie: employer })).data).toMatchObject({ status: "pending" });
    expect((await call("PUT", "/employer/jobs/1013", { body: JOB, cookie: employer })).status).toBe(409);
    expect((await call("PATCH", "/employer/jobs/1003/status", { body: { action: "pause" }, cookie: employer })).data).toMatchObject({ status: "paused" });
    expect((await call("PATCH", "/employer/jobs/1004/status", { body: { action: "resume" }, cookie: employer })).status).toBe(409);
    expect((await call("PATCH", "/employer/jobs/1004/status", { body: { action: "close", closeReason: "hired" }, cookie: employer })).data).toMatchObject({ status: "closed", closeReason: "hired" });
  });

  it("өргөдөл", async () => {
    const list = await call<{ counts: Record<string, number> }>("GET", "/employer/applications", { cookie: employer });
    expect(list.data.counts).toMatchObject({ all: 12, new: 5, seen: 4, interview: 2, selected: 1 });
    expect((await call("GET", "/employer/applications?jobId=1002", { cookie: employer })).status).toBe(400);
    expect((await call("PATCH", "/employer/applications/app-1", { body: { status: "seen" }, cookie: employer })).data).toMatchObject({ status: "seen" });
    expect((await call("PATCH", "/employer/applications/app-13", { body: { status: "seen" }, cookie: employer })).status).toBe(403);
    expect((await call("PATCH", "/employer/applications/app-2", { body: { status: "interview" }, cookie: employer })).status).toBe(400);
    expect((await call("PATCH", "/employer/applications/app-99", { body: { status: "seen" }, cookie: employer })).status).toBe(404);
  });

  it("горилогчийн сан, санал", async () => {
    expect((await call("GET", "/employer/candidates", { cookie: employer })).status).toBe(200);
    expect((await call("GET", "/employer/candidates/cand-2", { cookie: employer })).status).toBe(200);
    expect((await call("GET", "/employer/candidates/cand-99", { cookie: employer })).status).toBe(404);
    const offer = { message: "Ярилцлагад урьж байна.", interviewFormat: "online", proposedSlots: [future(3)], respondBy: future(2) };
    expect((await call("POST", "/employer/candidates/cand-2/offers", { body: offer, cookie: employer })).status).toBe(201);
    expect((await call("POST", "/employer/candidates/cand-2/offers", { body: offer, cookie: employer })).status).toBe(409);
    expect((await call("POST", "/employer/candidates/cand-3/offers", { body: { ...offer, interviewFormat: "inPerson" }, cookie: employer })).status).toBe(400);
  });

  it("статистик, мессеж, тусгай хүсэлт, санал хүсэлт", async () => {
    const stats = await call<{ totals: { views: number }; dailyViews: unknown[] }>("GET", "/employer/stats", { cookie: employer });
    expect(stats.data.totals.views).toBe(1284);
    expect(stats.data.dailyViews).toHaveLength(14);
    expect((await call("GET", "/employer/stats?jobId=9999", { cookie: employer })).status).toBe(404);
    expect((await call("GET", "/employer/messages", { cookie: employer })).status).toBe(200);
    expect((await call("POST", "/employer/messages", { body: { text: "Сайн байна уу" }, cookie: employer })).status).toBe(201);
    expect((await call("POST", "/employer/messages", { body: { text: " " }, cookie: employer })).status).toBe(400);
    const special = { requesterType: "seeker", professionId: "sales-rep", industryGroupId: "food" };
    expect((await call("POST", "/special-requests", { body: special })).status).toBe(401);
    expect((await call("POST", "/special-requests", { body: special, cookie: seeker })).status).toBe(201);
    expect((await call("POST", "/special-requests", { body: {}, cookie: seeker })).status).toBe(400);
    expect((await call("POST", "/feedback", { body: { topicId: "profile", phone: "99112233", message: "Баярлалаа" } })).status).toBe(201);
    expect((await call("POST", "/feedback", { body: { topicId: "x", phone: "1", message: "" } })).status).toBe(400);
  });
});

describe("админ", () => {
  it("дараалал", async () => {
    const queue = await call<{ items: unknown[]; summary: { orgs: { pending: number } } }>("GET", "/admin/queue", { cookie: admin });
    expect(queue.status).toBe(200);
    expect(queue.data.summary.orgs.pending).toBe(1);
    expect((await call("GET", "/admin/queue?type=job_review", { cookie: admin })).status).toBe(200);
    expect((await call("GET", "/admin/queue?type=x", { cookie: admin })).status).toBe(400);
    expect((await call("GET", "/admin/queue", { cookie: seeker })).status).toBe(403);
  });

  it("байгууллага, зар", async () => {
    expect((await call("GET", "/admin/orgs/company-7", { cookie: admin })).status).toBe(200);
    expect((await call("GET", "/admin/orgs/company-99", { cookie: admin })).status).toBe(404);
    expect((await call("PATCH", "/admin/orgs/company-7", { body: { status: "verified" }, cookie: admin })).status).toBe(400);
    const checklist = { registryMatch: true, phoneConfirmed: true, hiringNeedConfirmed: true };
    expect((await call("PATCH", "/admin/orgs/company-7", { body: { status: "verified", checklist }, cookie: admin })).data).toMatchObject({ verificationStatus: "verified" });
    const job = await call<{ flags: unknown[] }>("GET", "/admin/jobs/1015", { cookie: admin });
    expect(job.data.flags).toEqual([expect.objectContaining({ code: "age_limit" })]);
    expect((await call("GET", "/admin/jobs/9999", { cookie: admin })).status).toBe(404);
    expect((await call("PATCH", "/admin/jobs/1010", { body: { status: "rejected" }, cookie: admin })).status).toBe(400);
    expect((await call("PATCH", "/admin/jobs/1010", { body: { status: "open" }, cookie: admin })).data).toMatchObject({ job: { status: "open" } });
    expect((await call("PATCH", "/admin/jobs/1010", { body: { status: "open" }, cookie: admin })).status).toBe(409);
  });

  it("гомдол, мессеж, тусгай хүсэлт", async () => {
    expect((await call("GET", "/admin/reports/report-1", { cookie: admin })).data).toMatchObject({ reportCount: 2, primaryReason: "payment_demand" });
    expect((await call("GET", "/admin/reports/report-9", { cookie: admin })).status).toBe(404);
    expect((await call("PATCH", "/admin/reports/report-1", { body: {}, cookie: admin })).status).toBe(400);
    expect((await call("PATCH", "/admin/reports/report-1", { body: { decision: "dismiss" }, cookie: admin })).data).toMatchObject({ status: "resolved" });
    expect((await call("GET", "/admin/messages", { cookie: admin })).data).toMatchObject({ counts: { unanswered: 4, all: 5 } });
    expect((await call("GET", "/admin/special-requests/sr-1", { cookie: admin })).status).toBe(200);
    expect((await call("GET", "/admin/special-requests/sr-9", { cookie: admin })).status).toBe(404);
    expect((await call("PATCH", "/admin/special-requests/sr-1", { body: { stage: "matching" }, cookie: admin })).data).toMatchObject({ stage: "matching" });
    expect((await call("PATCH", "/admin/special-requests/sr-1", { body: { stage: "x" }, cookie: admin })).status).toBe(400);
  });
});

describe("dev туг", () => {
  it("mockEmpty жагсаалтыг хоосон, mockError 500 буцаана", async () => {
    expect((await call<{ items: unknown[]; total: number }>("GET", "/jobs?mockEmpty=1")).data).toMatchObject({ items: [], total: 0 });
    const error = await call("GET", "/jobs?mockError=1", { skipContract: true });
    expect(error.status).toBe(500);
    expect(error.data).toMatchObject({ code: "INTERNAL" });
    expect((await call("GET", "/nope", { skipContract: true })).status).toBe(404);
    expect((await call("DELETE", "/jobs", { skipContract: true })).status).toBe(405);
  });
});

afterAll(() => {
  // Гэрээний бүх үйлдэл дор хаяж нэг амжилттай (2xx) хариугаар шалгагдсан байх ёстой.
  const missing = API_OPERATIONS.map((op) => `${op.method} ${op.path}`).filter((key) => ![...(covered.get(key) ?? [])].some((status) => status < 300));
  expect(missing).toEqual([]);
});
