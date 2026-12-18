import { describe, expect, it, vi } from "vitest";
import {
  SALARY_NEGOTIABLE_TEXT,
  formatSalary,
  formatSalaryAmount,
  formatSalaryPeriod,
  formatSalaryText,
  formatTugrik,
  isSalaryNegotiable,
  normalizeSalaryRange,
  type Salary,
  type SalaryPeriod,
} from "./salary";

const month = (rest: Partial<Salary>): Salary => ({ negotiable: false, period: "month", ...rest });

describe("formatTugrik", () => {
  it.each([
    [0, "0"],
    [999, "999"],
    [1000, "1,000"],
    [80000, "80,000"],
    [100000, "100,000"],
    [1800000, "1,800,000"],
    [2500000, "2,500,000"],
    [1234567890, "1,234,567,890"],
  ])("%d → %s", (value, expected) => {
    expect(formatTugrik(value)).toBe(expected);
  });

  it("бутархайг бүхэл болгоно", () => {
    expect(formatTugrik(1500.6)).toBe("1,501");
  });

  it("toLocaleString, Intl-ээс хамаарахгүй", () => {
    vi.spyOn(Number.prototype, "toLocaleString").mockImplementation(() => "LOCALE");
    vi.spyOn(Intl, "NumberFormat").mockImplementation(() => {
      throw new Error("Intl.NumberFormat ашиглахгүй");
    });
    expect(formatTugrik(2500000)).toBe("2,500,000");
    expect(formatSalaryAmount(month({ min: 2500000, max: 3500000 }))).toBe("2,500,000 – 3,500,000₮");
  });
});

describe("formatSalaryAmount: 4 хувилбар", () => {
  it("доод + дээд → «2,500,000 – 3,500,000₮»", () => {
    expect(formatSalaryAmount(month({ min: 2500000, max: 3500000 }))).toBe("2,500,000 – 3,500,000₮");
  });

  it("зөвхөн доод → «1,800,000₮-аас»", () => {
    expect(formatSalaryAmount(month({ min: 1800000 }))).toBe("1,800,000₮-аас");
  });

  it("зөвхөн дээд → «3,000,000₮ хүртэл»", () => {
    expect(formatSalaryAmount(month({ max: 3000000 }))).toBe("3,000,000₮ хүртэл");
  });

  it("тохиролцоно → «Цалин тохиролцоно»", () => {
    expect(formatSalaryAmount(month({ negotiable: true }))).toBe("Цалин тохиролцоно");
    expect(SALARY_NEGOTIABLE_TEXT).toBe("Цалин тохиролцоно");
  });

  it("өдрийн муж (preview: «80,000 – 100,000₮»)", () => {
    expect(formatSalaryAmount({ min: 80000, max: 100000, negotiable: false, period: "day" })).toBe("80,000 – 100,000₮");
  });

  it("тэмдэгт: ASCII зай, U+2013 зураас, ₮ (U+20AE) зайгүй, «-аас» нь ASCII зураас", () => {
    const range = formatSalaryAmount(month({ min: 2500000, max: 3500000 }));
    expect(range).toBe("2,500,000 – 3,500,000₮");
    expect(range).not.toMatch(/[   ]/);
    expect(range).not.toContain(" ₮");
    expect(formatSalaryAmount(month({ min: 1800000 }))).toBe("1,800,000₮-аас");
  });
});

describe("«0 – 0₮» хэзээ ч гарахгүй", () => {
  it.each<[string, Partial<Salary>]>([
    ["хоосон", {}],
    ["0, 0", { min: 0, max: 0 }],
    ["null, null", { min: null, max: null }],
    ["сөрөг", { min: -100, max: -1 }],
    ["NaN, Infinity", { min: Number.NaN, max: Number.POSITIVE_INFINITY }],
    ["0.4 (бүхэлдээ 0)", { min: 0.4 }],
  ])("%s → «Цалин тохиролцоно»", (_, rest) => {
    const salary = month(rest);
    expect(formatSalaryAmount(salary)).toBe("Цалин тохиролцоно");
    expect(isSalaryNegotiable(salary)).toBe(true);
    expect(formatSalaryAmount(salary)).not.toContain("0₮");
  });

  it("доод 0 → зөвхөн дээд", () => {
    expect(formatSalaryAmount(month({ min: 0, max: 3000000 }))).toBe("3,000,000₮ хүртэл");
  });

  it("дээд 0 → зөвхөн доод", () => {
    expect(formatSalaryAmount(month({ min: 1800000, max: 0 }))).toBe("1,800,000₮-аас");
  });
});

describe("тохиролцоно ба бусад дүрэм", () => {
  it("negotiable=true бол дүн байсан ч «Цалин тохиролцоно»", () => {
    expect(formatSalaryAmount(month({ negotiable: true, min: 2500000, max: 3500000 }))).toBe("Цалин тохиролцоно");
  });

  it("доод > дээд бол сольж эрэмбэлнэ", () => {
    expect(normalizeSalaryRange({ min: 3500000, max: 2500000 })).toEqual({ min: 2500000, max: 3500000 });
    expect(formatSalaryAmount(month({ min: 3500000, max: 2500000 }))).toBe("2,500,000 – 3,500,000₮");
  });

  it("доод = дээд бол муж хэвээр (design-д тогтмол цалингийн хувилбар байхгүй)", () => {
    expect(formatSalaryAmount(month({ min: 2500000, max: 2500000 }))).toBe("2,500,000 – 2,500,000₮");
  });
});

describe("formatSalaryPeriod", () => {
  it.each<[SalaryPeriod, string]>([
    ["month", "/ сар"],
    ["day", "/ өдөр"],
  ])("%s → «%s»", (period, expected) => {
    expect(formatSalaryPeriod(period)).toBe(expected);
  });

  it("үл мэдэгдэх утга → «/ сар» (README: бусдад «/ сар»)", () => {
    expect(formatSalaryPeriod("year" as SalaryPeriod)).toBe("/ сар");
    expect(formatSalaryPeriod("hour" as SalaryPeriod)).toBe("/ сар");
  });
});

describe("formatSalary, formatSalaryText", () => {
  it("дүн + хугацаа", () => {
    const salary = month({ min: 2500000, max: 3500000 });
    expect(formatSalary(salary)).toEqual({ amount: "2,500,000 – 3,500,000₮", period: "/ сар", negotiable: false });
    expect(formatSalaryText(salary)).toBe("2,500,000 – 3,500,000₮ / сар");
  });

  it("тохиролцоно үед хугацаагүй", () => {
    const salary: Salary = { negotiable: true, period: "day" };
    expect(formatSalary(salary)).toEqual({ amount: "Цалин тохиролцоно", period: undefined, negotiable: true });
    expect(formatSalaryText(salary)).toBe("Цалин тохиролцоно");
  });

  it("өдөр", () => {
    expect(formatSalaryText({ min: 80000, max: 100000, negotiable: false, period: "day" })).toBe("80,000 – 100,000₮ / өдөр");
  });
});
