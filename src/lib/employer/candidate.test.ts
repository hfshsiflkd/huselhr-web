// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { CandidateDetail, EmployerApplicationPage } from "@/lib/api/schema";
import { applicationMeta, candidateIdentity, poolMeta, withStage } from "./candidate";
import { formatShare, remainingDays } from "./stats";

const candidate = {
  id: "c1",
  profileType: "full",
  desiredOccupations: ["Мерчиндайзер"],
  experience: { id: "1-3", label: "1–3 жил" },
  location: { id: "bayangol", label: "Баянгол дүүрэг" },
  startTiming: { id: "urgent", label: "Яаралтай" },
  highlights: [],
  matchScore: 70,
  contactVisible: false,
  name: "[ОВОГ НЭР]",
  phone: "[УТАС]",
} as unknown as CandidateDetail;

describe("горилогчийн нууцлал", () => {
  it("contactVisible false бол нэр, утас андуурч ирсэн ч гарахгүй", () => {
    expect(candidateIdentity(candidate)).toEqual({ title: "Мерчиндайзер", initials: "МЕ", phone: null });
  });
  it("зөвшөөрсний дараа нэр, утас харагдана", () => {
    expect(candidateIdentity({ ...candidate, contactVisible: true })).toMatchObject({ title: "[ОВОГ НЭР]", phone: "[УТАС]" });
  });
  it("сангийн картад нэр хэзээ ч гарахгүй", () => {
    const card: Partial<CandidateDetail> = { ...candidate };
    delete card.contactVisible;
    expect(candidateIdentity(card as CandidateDetail).title).toBe("Мерчиндайзер");
  });
});

it("мета мөр", () => {
  expect(applicationMeta(candidate)).toEqual(["Мерчиндайзер", "1–3 жил", "Баянгол дүүрэг", "Бүрэн анкет"]);
  expect(poolMeta(candidate)).toEqual(["1–3 жил", "Баянгол дүүрэг", "Ажилд орох: Яаралтай", "Бүрэн анкет"]);
  expect(poolMeta({ ...candidate, startTiming: null, profileType: "quick" })).toEqual(["1–3 жил", "Баянгол дүүрэг", "Товч бүртгэл"]);
});

describe("withStage", () => {
  const page = {
    items: [
      { id: "a", status: "new", isNew: true },
      { id: "b", status: "seen", isNew: false },
    ],
    counts: { all: 2, new: 1, seen: 1, interview: 0, selected: 0, rejected: 0, withdrawn: 0 },
  } as unknown as EmployerApplicationPage;
  it("мөр, тоог шилжүүлж, анхны объектыг өөрчлөхгүй", () => {
    const next = withStage(page, "a", "selected");
    expect(next.items[0]).toMatchObject({ status: "selected", isNew: false });
    expect(next.counts).toMatchObject({ all: 2, new: 0, seen: 1, selected: 1 });
    expect(page.counts.new).toBe(1);
    expect(withStage(next, "a", "new")).toEqual(page);
  });
  it("мөр байхгүй эсвэл шат ижил бол хэвээр", () => {
    expect(withStage(page, "x", "seen")).toBe(page);
    expect(withStage(page, "b", "seen")).toBe(page);
  });
});

it("статистикийн текст", () => {
  expect(formatShare(12, 1284)).toBe("0.9%");
  expect(formatShare(0, 40)).toBe("0.0%");
  expect(formatShare(0, 0)).toBe("—");
  const now = "2026-12-17T10:00:00+08:00";
  expect(remainingDays("2027-01-10T23:59:00+08:00", now)).toBe("24 хоног");
  expect(remainingDays("2026-12-17T23:59:00+08:00", now)).toBe("Өнөөдөр дуусна");
  expect(remainingDays("2026-12-10T00:00:00+08:00", now)).toBe("Хугацаа дууссан");
  expect(remainingDays(null, now)).toBe("—");
});
