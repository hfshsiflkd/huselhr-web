// @vitest-environment node
/** Fixture: тоо, төлөв, цалингийн хэлбэр, орлуулагч, огнооны шилжилт. */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createMockDb, FIXTURE_TODAY } from "../db";

const fixturesDir = path.resolve(process.cwd(), "src/mocks/fixtures");
const db = createMockDb(Date.parse(`${FIXTURE_TODAY}T10:00:00+08:00`));

describe("fixtures", () => {
  it("зар 30 (нийтийн нээлттэй 18, хянагдаж буй 8, Нүүр «1–8 / 18 зар»): эхний 8 нь design/data-jobs.sample.json-ийн дарааллаар", () => {
    const sample = JSON.parse(readFileSync(path.resolve(process.cwd(), "design/data-jobs.sample.json"), "utf8")) as { jobs: { t: string }[] };
    expect(db.jobs).toHaveLength(30);
    expect(db.jobs.filter((job) => job.status === "open")).toHaveLength(18);
    expect(db.jobs.slice(0, 8).map((job) => job.title)).toEqual(sample.jobs.map((job) => job.t));
  });

  it("зарын бүх төлөв ба цалингийн 4 хэлбэр", () => {
    expect(new Set(db.jobs.map((job) => job.status))).toEqual(new Set(["open", "closed", "paused", "pending", "rejected"]));
    expect(db.jobs.some((job) => job.status === "closed" && job.closeReason === "expired")).toBe(true);
    expect(db.jobs.some((job) => job.status === "rejected" && job.rejectReason)).toBe(true);
    const variant = (s: (typeof db.jobs)[number]["salary"]) => (s.negotiable ? "negotiable" : s.min !== null && s.max !== null ? "range" : s.min !== null ? "from" : "upTo");
    expect(new Set(db.jobs.map((job) => variant(job.salary)))).toEqual(new Set(["range", "from", "upTo", "negotiable"]));
    expect(db.jobs.filter((job) => job.salary.period === "day").every((job) => job.schedule.id === "daily")).toBe(true);
  });

  it("байгууллага 10 (нэг нь логогүй, гурав нь хүлээгдэж буй), горилогч 10", () => {
    expect(db.companies).toHaveLength(10);
    expect(db.companies.filter((company) => company.logoUrl === null)).toHaveLength(1);
    expect(db.companies.filter((company) => company.verificationStatus === "pending").map((company) => company.id)).toEqual(["company-8", "company-9", "company-10"]);
    expect(db.candidates).toHaveLength(10);
  });

  it("онцлох ажил олгогч Pub-Home-ийн дарааллаар, горилогчийн тохирох зар 6, ноорог 1", () => {
    const featured = db.companies.filter((company) => company.featuredRank !== null).sort((a, b) => a.featuredRank! - b.featuredRank!);
    expect(featured.map((company) => [company.id, company.supporterSince])).toEqual([
      ["company-4", 2023],
      ["company-3", 2025],
      ["company-2", 2026],
    ]);
    const seeker = db.profiles.find((profile) => profile.userId === "seeker-1")!;
    expect(seeker.matchJobIds).toHaveLength(6);
    expect(seeker.matchJobIds!.every((id) => db.jobs.find((job) => job.id === id)?.status === "open")).toBe(true);
    expect(db.jobDrafts.map((draft) => [draft.id, draft.companyId])).toEqual([["1024", "company-8"]]);
  });

  it("хувийн мэдээлэл зөвхөн [..] орлуулагч: утас, имэйл, регистр байхгүй", () => {
    for (const file of readdirSync(fixturesDir)) {
      const text = readFileSync(path.join(fixturesDir, file), "utf8");
      expect(text, file).not.toMatch(/(?<![0-9])[0-9]{8}(?![0-9])/);
      expect(text, file).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
      expect(text, file).not.toMatch(/[А-ЯЁӨҮ]{2}[0-9]{8}/);
    }
    expect(db.companies.every((company) => company.name === "[БАЙГУУЛЛАГЫН НЭР]" && company.phone === "[УТАС]")).toBe(true);
    expect(db.candidates.every((candidate) => candidate.name === "[ОВОГ НЭР]")).toBe(true);
  });

  it("огноо өнөөдөр рүү шилжинэ (artboard-ын «Өнөөдөр» хэвээр)", () => {
    expect(db.shiftDays).toBe(0);
    expect(db.jobs[0].postedAt).toBe(`${FIXTURE_TODAY}T09:00:00+08:00`);
    const later = createMockDb(Date.parse("2027-01-05T08:00:00+08:00"));
    expect(later.shiftDays).toBe(19);
    expect(later.jobs[0].postedAt).toBe("2027-01-05T09:00:00+08:00");
    expect(later.employerStats[0].dailyViews.at(-1)?.date).toBe("2027-01-05");
  });
});
