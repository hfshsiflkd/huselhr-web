// @vitest-environment node
/**
 * Гэрээний жишээ (contracts/examples/<operationId>.json) mock fixture-ээс гарна. Гараар засахгүй:
 *
 *   npm run api:examples   дахин үүсгэнэ
 *
 * Тест нь хуучирсан жишээг барина. Хариу бүрийг `call()` гэрээний схемээр шалгасан байдаг.
 * `path`: хүсэлтийн жишээ хаяг, scripts/api-smoke.ts мөн хэрэглэнэ.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { API_OPERATIONS, matchOperation, type HttpMethod } from "@/lib/api/groups";
import { FIXTURE_TODAY, getDb, resetMockDb } from "../db";
import { call, loginAs, openapi } from "./contract-helpers";

interface Sample {
  /** Mock хэрэглэгчийн id. */
  as?: string;
  /** Функц бол fixture ачаалсны дараа бодогдоно. */
  body?: unknown;
  /** Жишээний өмнөх төлөвийг бэлдэнэ. */
  before?: () => Promise<unknown>;
}

const NOW = `${FIXTURE_TODAY}T10:00:00+08:00`;
const day = (date: string, time = "10:00") => `${date}T${time}:00+08:00`;
const file = (name: string, type: string) => {
  const form = new FormData();
  form.append("file", new File([new Uint8Array(1024)], name, { type }));
  return form;
};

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
  duties: ["Харилцагчдаар үйлчлэх", "Захиалга авах"],
  termsAccepted: true,
  draft: false,
};
const CONTACT = { industryId: "food", contactName: "[ОВОГ НЭР]", contactPosition: "Захирал", phone: "99112233", email: "info@example.com" };
const ORG = { ...CONTACT, employeeCountId: "10-49" };
const PHONE = { audience: "seeker", phone: "99112233" };
const seeker = (body?: unknown): Sample => ({ as: "seeker-1", body });
const employer = (body?: unknown): Sample => ({ as: "employer-1", body });
const admin = (body?: unknown): Sample => ({ as: "admin-1", body });

const SAMPLES: Record<string, Sample> = {
  "GET /taxonomies": {},
  "GET /jobs?profession=sales-rep&pageSize=2": {},
  "GET /jobs/1001": seeker(),
  "GET /jobs/1001/similar": {},
  "POST /jobs/1001/reports": { body: { reason: "fake" } },
  "GET /companies/featured": {},
  "GET /companies/baiguullaga-1": {},
  "POST /auth/otp/request": { body: PHONE },
  "POST /auth/otp/verify": { body: { ...PHONE, code: "135790" }, before: () => call("POST", "/auth/otp/request", { body: PHONE }) },
  "POST /auth/logout": seeker(),
  "GET /me": seeker(),

  "GET /me/profile": seeker(),
  "PUT /me/profile": seeker(PROFILE),
  "PATCH /me/profile": seeker({ major: "Маркетинг" }),
  "POST /me/profile/deletion-code": seeker(),
  "PATCH /me/profile/status": seeker({ action: "extend" }),
  "DELETE /me/profile": { ...seeker({ code: "135790" }), before: () => call("POST", "/me/profile/deletion-code", { cookie: loginAs("seeker-1") }) },
  "POST /me/profile/cv": seeker(file("cv.pdf", "application/pdf")),
  "DELETE /me/profile/cv": seeker(),
  "GET /me/matches?pageSize=2": seeker(),
  "POST /jobs/1003/applications": seeker({ message: "Сайн байна уу. Ажлын байранд сонирхож байна." }),
  "GET /me/applications": seeker(),
  "DELETE /me/applications/app-13": seeker(),
  "GET /me/saved?pageSize=2": seeker(),
  "PUT /me/saved/1005": seeker(),
  "DELETE /me/saved/1001": seeker(),
  "GET /me/follows?pageSize=2": seeker(),
  "PUT /me/follows/company-2": seeker(),
  "DELETE /me/follows/company-1": seeker(),
  "GET /me/alerts": seeker(),
  "POST /me/alerts": seeker({ criteria: { profession: ["sales-rep"], location: ["bayanzurkh"] }, frequency: "daily", channels: ["sms"] }),
  "PATCH /me/alerts/alert-1": seeker({ frequency: "weekly", channels: ["email"] }),
  "DELETE /me/alerts/alert-1": seeker(),
  "GET /me/notifications": seeker(),
  "POST /me/notifications/read": seeker({ all: true }),
  "GET /me/offers": seeker(),
  "POST /me/offers/offer-1/accept": seeker(() => ({ slot: getDb().offers.find(({ id }) => id === "offer-1")!.proposedSlots[0] })),
  "POST /me/offers/offer-1/propose": seeker({ slot: day("2026-12-21") }),
  "POST /me/offers/offer-1/decline": seeker({ reason: "location" }),

  "POST /employers": {
    body: { ...CONTACT, name: "[БАЙГУУЛЛАГЫН НЭР]", registerNumber: "7654321", contractAccepted: true },
  },
  "GET /employer/org": employer(),
  "PUT /employer/org": employer(ORG),
  "POST /employer/org/logo": employer(file("logo.png", "image/png")),
  "GET /employer/org/contract": employer(),
  "GET /employer/jobs?pageSize=2": employer(),
  "POST /employer/jobs": employer(JOB),
  "GET /employer/jobs/1001": employer(),
  "PUT /employer/jobs/1001": employer(JOB),
  "DELETE /employer/jobs/1024": { as: "employer-8" },
  "PATCH /employer/jobs/1003/status": employer({ action: "pause" }),
  "GET /employer/applications?pageSize=2": employer(),
  "GET /employer/applications/export?jobId=1001": employer(),
  "PATCH /employer/applications/app-1": employer({ status: "seen" }),
  "GET /employer/candidates?pageSize=2": employer(),
  "GET /employer/candidates/cand-1": employer(),
  "GET /employer/candidates/cand-1/cv": employer(),
  "POST /employer/candidates/cand-2/offers": employer({
    message: "Ярилцлагад урьж байна.",
    interviewFormat: "online",
    proposedSlots: [day("2026-12-21"), day("2026-12-22", "14:00")],
    respondBy: day("2026-12-20", "18:00"),
  }),
  "GET /employer/stats": employer(),
  "GET /employer/messages": employer(),
  "POST /employer/messages": employer({ text: "Сайн байна уу. Зарын талаар асуух зүйл байна." }),
  "POST /employer/messages/read": employer(),
  "POST /special-requests": seeker({ requesterType: "seeker", professionId: "sales-rep", industryGroupId: "food" }),
  "POST /feedback": { body: { topicId: "profile", phone: "99112233", message: "Анкетын тухай санал байна." } },

  "GET /admin/queue?pageSize=3": admin(),
  "POST /admin/search": admin({ q: "промоутер" }),
  "GET /admin/orgs/company-8": admin(),
  "PATCH /admin/orgs/company-8": admin({ status: "verified", checklist: { registryMatch: true, phoneConfirmed: true, hiringNeedConfirmed: true } }),
  "GET /admin/jobs/1015": admin(),
  "PATCH /admin/jobs/1010": admin({ status: "open" }),
  "GET /admin/reports/report-1": admin(),
  "PATCH /admin/reports/report-1": admin({ decision: "dismiss" }),
  "GET /admin/messages": admin(),
  "GET /admin/messages/thread-1": admin(),
  "PATCH /admin/messages/thread-1": admin({ status: "resolved" }),
  "POST /admin/messages/thread-1/replies": admin({ text: "Сайн байна уу, шалгаад хариулъя." }),
  "GET /admin/special-requests/sr-1": admin(),
  "PATCH /admin/special-requests/sr-1": admin({ stage: "matching" }),
};

/** Олон үйлдэлд хамаарах алдааны хариу (openapi.yaml `components/responses`). */
const ERRORS: Record<string, Sample & { request: string }> = {
  ClientError: { request: "GET /jobs?pageSize=0" },
  ValidationFailed: { request: "POST /jobs/1001/reports", body: {} },
  Unauthorized: { request: "GET /me/profile" },
  Forbidden: { request: "GET /employer/org", ...seeker() },
  NotFound: { request: "GET /jobs/9999" },
  Conflict: { request: "POST /jobs/1001/applications", ...seeker({}) },
  OtpError: { request: "POST /auth/otp/verify", body: { ...PHONE, code: "000000" }, before: () => call("POST", "/auth/otp/request", { body: PHONE }) },
};

const split = (request: string) => {
  const [method, url] = request.split(" ") as [HttpMethod, string];
  return { method, url, operation: matchOperation(method, url.split("?")[0])!.operation };
};
async function send(request: string, { as, body, before }: Sample) {
  await before?.();
  const { method, url } = split(request);
  const sent = typeof body === "function" ? body() : body;
  return { sent, response: await call(method, url, { body: sent, cookie: as && loginAs(as) }) };
}
const save = (name: string, content: unknown) => expect(JSON.stringify(content, null, 2) + "\n").toMatchFileSnapshot(`../../../contracts/examples/${name}.json`);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(NOW) });
  vi.stubEnv("MOCK_OTP_CODE", "135790");
  resetMockDb();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  resetMockDb();
});

describe("гэрээний жишээ", () => {
  it("үйлдэл бүр нэг жишээтэй", () => {
    const listed = Object.keys(SAMPLES).map((request) => split(request).operation);
    expect(new Set(listed)).toEqual(new Set(API_OPERATIONS));
    expect(listed).toHaveLength(API_OPERATIONS.length);
  });

  it.each(Object.entries(SAMPLES))("%s", async (request, sample) => {
    const { method, url, operation } = split(request);
    const { sent, response } = await send(request, sample);
    expect(response.status).toBeLessThan(300);
    const id = openapi.paths[operation.path][method.toLowerCase()].operationId as string;
    // PDF, CV: хоёртын файл тул хариуны жишээгүй. 204: биегүй.
    const readable = /^(application\/json|text\/csv)/.test(response.headers.get("content-type") ?? "");
    await save(id, {
      path: url,
      ...(sent && !(sent instanceof FormData) ? { request: { value: sent } } : {}),
      ...(readable ? { response: { value: response.data } } : {}),
    });
  });

  it("алдааны хариу", async () => {
    const examples: Record<string, unknown> = {};
    for (const [name, { request, ...sample }] of Object.entries(ERRORS)) {
      resetMockDb();
      const { response } = await send(request, sample);
      expect(response.status, name).toBeGreaterThanOrEqual(400);
      examples[name] = { summary: `${request} → ${response.status}`, value: response.data };
    }
    await save("errors", examples);
  });
});
