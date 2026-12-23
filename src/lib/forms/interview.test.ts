// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { INTERVIEW_DEFAULTS, interviewSchema, OFFER_DEFAULTS, offerSchema, toInterviewBody, toLocalInput, toOfferBody, type OfferValues } from "./interview";

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-17T10:00:00+08:00"));
});
afterAll(() => {
  vi.useRealTimers();
});
const issues = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join("."), issue.message]));

describe("ярилцлагын урилга", () => {
  it("цаг, биечлэн үед хаяг заавал", () => {
    expect(issues(interviewSchema.safeParse(INTERVIEW_DEFAULTS))).toEqual({
      at: "Ярилцлагын цагаа оруулна уу.",
      address: "Ярилцлагын хаягаа бичнэ үү.",
    });
    expect(interviewSchema.safeParse({ at: "2026-12-20T10:00", format: "online", address: "" }).success).toBe(true);
  });
  it("өнгөрсөн цаг болохгүй", () => {
    expect(issues(interviewSchema.safeParse({ at: "2026-12-17T09:59", format: "online", address: "" }))).toEqual({ at: "Ирээдүйн цаг сонгоно уу." });
  });
  it("Улаанбаатарын цагаар илгээж, буцааж уншина", () => {
    const body = toInterviewBody({ at: "2026-12-20T10:00", format: "online", address: "үлдсэн текст" });
    expect(body).toEqual({ at: "2026-12-20T10:00:00+08:00", format: "online", address: null });
    expect(toLocalInput("2026-12-20T02:00:00Z")).toBe("2026-12-20T10:00");
  });
});

describe("санал", () => {
  const valid: OfferValues = { jobId: "", message: " Урьж байна. ", format: "inPerson", address: "[ХАЯГ]", slots: [{ at: "2026-12-20T10:00" }], respondBy: "2026-12-17" };
  it("хоосон маягт талбар бүрийг заана", () => {
    expect(Object.keys(issues(offerSchema.safeParse(OFFER_DEFAULTS))).sort()).toEqual(["address", "message", "respondBy", "slots.0.at"]);
  });
  it("давхардсан цагийг заана", () => {
    expect(issues(offerSchema.safeParse({ ...valid, slots: [...valid.slots, ...valid.slots] }))).toEqual({ "slots.1.at": "Энэ цагийг аль хэдийн оруулсан." });
  });
  it("биеийг contract-ын хэлбэрт хувиргана", () => {
    expect(offerSchema.safeParse(valid).success).toBe(true);
    expect(toOfferBody(valid)).toEqual({
      jobId: null,
      message: "Урьж байна.",
      interviewFormat: "inPerson",
      address: "[ХАЯГ]",
      proposedSlots: ["2026-12-20T10:00:00+08:00"],
      respondBy: "2026-12-17T23:59:00+08:00",
    });
  });
});
