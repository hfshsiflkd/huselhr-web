import { describe, expect, it } from "vitest";
import {
  calendarDaysAgo,
  daysUntil,
  formatDate,
  formatDateTime,
  formatDeadline,
  formatElapsed,
  formatRelativeDate,
  formatRelativeDateTime,
  formatTime,
  formatWeekday,
} from "./date";

// 2026.12.18 10:00 Улаанбаатар
const NOW = "2026-12-18T10:00:00+08:00";

describe("үнэмлэхүй формат", () => {
  it("огноо, цагийг Улаанбаатарын цагаар бичнэ", () => {
    expect(formatDate("2026-12-15T09:12:00+08:00")).toBe("2026.12.15");
    expect(formatTime("2026-12-20T10:00:00+08:00")).toBe("10:00");
    expect(formatDateTime("2026-12-20T10:00:00+08:00")).toBe("2026.12.20 · 10:00");
  });

  it("гараг", () => {
    expect(formatWeekday("2026-12-17T09:00:00+08:00")).toBe("Пүрэв");
    expect(formatWeekday("2026-12-20T17:00:00Z")).toBe("Даваа");
  });

  it("UTC-ээр өгсөн ч UB-ийн өдрөөр тооцно", () => {
    // 2026-12-15T17:30Z = 2026.12.16 01:30 UB
    expect(formatDateTime("2026-12-15T17:30:00Z")).toBe("2026.12.16 · 01:30");
  });

  it("буруу огноонд алдаа шиднэ", () => {
    expect(() => formatDate("not-a-date")).toThrow(RangeError);
  });
});

describe("formatRelativeDate (content.md)", () => {
  it.each([
    ["2026-12-18T00:05:00+08:00", "Өнөөдөр"],
    ["2026-12-17T23:59:00+08:00", "Өчигдөр"],
    ["2026-12-16T12:00:00+08:00", "2 хоногийн өмнө"],
    ["2026-12-12T12:00:00+08:00", "6 хоногийн өмнө"],
    ["2026-12-11T12:00:00+08:00", "2026.12.11"],
    ["2026-12-19T09:00:00+08:00", "Өнөөдөр"],
  ])("%s → %s", (value, expected) => {
    expect(formatRelativeDate(value, NOW)).toBe(expected);
  });

  it("хуанлийн өдрөөр (24 цагаар биш) тоолно", () => {
    expect(calendarDaysAgo("2026-12-17T23:00:00+08:00", "2026-12-18T00:30:00+08:00")).toBe(1);
  });
});

describe("formatRelativeDateTime", () => {
  it("өнөөдөр, өчигдөр, бусад", () => {
    expect(formatRelativeDateTime("2026-12-18T08:14:00+08:00", NOW)).toBe("Өнөөдөр 08:14");
    expect(formatRelativeDateTime("2026-12-17T18:30:00+08:00", NOW)).toBe("Өчигдөр 18:30");
    expect(formatRelativeDateTime("2026-12-15T10:12:00+08:00", NOW)).toBe("2026.12.15 · 10:12");
  });
});

describe("formatDeadline (content.md)", () => {
  it("ирээдүй: «… хүртэл (N хоног)»", () => {
    expect(formatDeadline("2027-01-16T23:59:59+08:00", NOW)).toBe("2027.01.16 хүртэл (29 хоног)");
    expect(daysUntil("2027-01-16T23:59:59+08:00", NOW)).toBe(29);
  });

  it("өнөөдөр дуусах", () => {
    expect(formatDeadline("2026-12-18T23:59:59+08:00", NOW)).toBe("Өнөөдөр дуусна");
  });

  it("дууссан (өнөөдрийн өнгөрсөн цаг ч)", () => {
    expect(formatDeadline("2026-12-18T09:00:00+08:00", NOW)).toBe("Хугацаа дууссан");
    expect(formatDeadline("2026-12-01T00:00:00+08:00", NOW)).toBe("Хугацаа дууссан");
  });
});

describe("formatElapsed", () => {
  it.each([
    ["2026-12-18T09:20:00+08:00", "40 мин"],
    ["2026-12-18T08:00:00+08:00", "2 цаг"],
    ["2026-12-17T08:00:00+08:00", "26 цаг"],
    ["2026-12-15T10:00:00+08:00", "3 хоног"],
    ["2026-12-18T11:00:00+08:00", "0 мин"],
  ])("%s → %s", (value, expected) => {
    expect(formatElapsed(value, NOW)).toBe(expected);
  });
});
