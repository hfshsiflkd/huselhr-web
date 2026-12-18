// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  CLEAR_FILTERS_PATCH,
  DEFAULT_JOB_FILTERS,
  countActiveFilters,
  filterChips,
  jobFiltersHref,
  loadJobFilters,
  normalizeJobFilters,
  salaryChipLabel,
  toJobsQuery,
  withPageReset,
  type JobFilters,
} from "./filters";

const load = (search: string) => normalizeJobFilters(loadJobFilters(new URLSearchParams(search)));

describe("URL → шүүлт", () => {
  it("хоосон URL бол анхдагч утга", () => {
    expect(load("")).toEqual(DEFAULT_JOB_FILTERS);
    expect(DEFAULT_JOB_FILTERS).toMatchObject({ q: "", tab: "all", sort: "newest", page: 1, loc: [], salaryMin: null });
  });

  it("бүх түлхүүрийг уншина", () => {
    const filters = load(
      "q=ундаа&loc=bayanzurkh,khan-uul&prof=sales-rep&lvl=executor&type=daily&salaryMin=1000000&salaryMax=3000000&quick=urgent&tab=new&sort=salary&page=2",
    );
    expect(filters).toEqual({
      q: "ундаа",
      loc: ["bayanzurkh", "khan-uul"],
      prof: ["sales-rep"],
      lvl: ["executor"],
      type: ["daily"],
      salaryMin: 1_000_000,
      salaryMax: 3_000_000,
      quick: ["urgent"],
      tab: "new",
      sort: "salary",
      page: 2,
    });
  });

  it("буруу утгыг цэвэрлэнэ (таб, эрэмбэ, хуудас, id, сөрөг цалин, урт түлхүүр үг)", () => {
    const filters = load(
      `q=${"а".repeat(150)}&tab=bogus&sort=price&page=-3&loc=bayanzurkh,BAD ID,bayanzurkh,<x>&salaryMin=-5&salaryMax=abc`,
    );
    expect(filters.q).toHaveLength(100);
    expect(filters.tab).toBe("all");
    expect(filters.sort).toBe("newest");
    expect(filters.page).toBe(1);
    expect(filters.loc).toEqual(["bayanzurkh"]);
    expect(filters.salaryMin).toBeNull();
    expect(filters.salaryMax).toBeNull();
  });

  it("хэт том хуудас, цалинг хязгаарлана", () => {
    const filters = load("page=999999&salaryMin=99999999999");
    expect(filters.page).toBe(10_000);
    expect(filters.salaryMin).toBe(1_000_000_000);
  });
});

describe("шүүлт → GET /jobs query", () => {
  it("анхдагч утгыг илгээхгүй", () => {
    expect(toJobsQuery(DEFAULT_JOB_FILTERS)).toEqual({});
  });

  it("URL түлхүүрийг гэрээний нэр рүү хөрвүүлнэ", () => {
    const filters = load("loc=bayanzurkh&prof=sales-rep&lvl=executor&type=daily&quick=urgent&tab=daily&sort=salary&page=3&salaryMin=0");
    expect(toJobsQuery(filters)).toEqual({
      location: ["bayanzurkh"],
      profession: ["sales-rep"],
      level: ["executor"],
      schedule: ["daily"],
      quick: ["urgent"],
      tab: "daily",
      sort: "salary",
      page: 3,
      salaryMin: 0,
    });
  });
});

describe("шүүлт → URL", () => {
  it("анхдагч бол «/»", () => {
    expect(jobFiltersHref(DEFAULT_JOB_FILTERS)).toBe("/");
  });

  it("patch нэмж, анхдагчийг хасна, буцаан уншихад ижил", () => {
    const base = load("loc=bayanzurkh&tab=new");
    const href = jobFiltersHref(base, { page: 2, sort: "salary" });
    expect(href).toBe("/?loc=bayanzurkh&tab=new&sort=salary&page=2");
    expect(load(href.slice(2))).toEqual({ ...base, page: 2, sort: "salary" });
    expect(jobFiltersHref(base, { page: 1, tab: "all" })).toBe("/?loc=bayanzurkh");
  });

  it("олон утга таслалаар, кирилл түлхүүр үг кодлогдоно", () => {
    const href = jobFiltersHref({ ...DEFAULT_JOB_FILTERS, q: "ус ундаа", loc: ["bayanzurkh", "khan-uul"] });
    expect(load(new URL(href, "http://x").search)).toMatchObject({ q: "ус ундаа", loc: ["bayanzurkh", "khan-uul"] });
  });
});

describe("тоолох, chip", () => {
  const filters: JobFilters = { ...DEFAULT_JOB_FILTERS, prof: ["sales-rep"], loc: ["bayanzurkh", "nalaikh"], salaryMin: 5_000_000 };
  const lists = {
    prof: [{ id: "sales-rep", label: "Худалдааны төлөөлөгч" }],
    loc: [
      { id: "bayanzurkh", label: "Баянзүрх дүүрэг" },
      { id: "nalaikh", label: "Налайх дүүрэг" },
    ],
    lvl: [],
    type: [],
    quick: [],
  };

  it("«Шүүлтүүр (N)»: ангилал бүр 1, цалингийн муж 1, таб/түлхүүр үг тооцохгүй", () => {
    expect(countActiveFilters(filters)).toBe(4);
    expect(countActiveFilters({ ...DEFAULT_JOB_FILTERS, salaryMax: 1, salaryMin: 2 })).toBe(1);
    expect(countActiveFilters(DEFAULT_JOB_FILTERS)).toBe(0);
  });

  it("chip дараалал ба хасах patch", () => {
    const chips = filterChips(filters, lists);
    expect(chips.map((chip) => chip.label)).toEqual([
      "Худалдааны төлөөлөгч",
      "Баянзүрх дүүрэг",
      "Налайх дүүрэг",
      "5,000,000₮-өөс дээш",
    ]);
    expect(chips[0].remove).toEqual({ prof: null });
    expect(chips[1].remove).toEqual({ loc: ["nalaikh"] });
    expect(chips[3].remove).toEqual({ salaryMin: null, salaryMax: null });
  });

  it("үл мэдэгдэх id-д chip гаргахгүй", () => {
    expect(filterChips({ ...DEFAULT_JOB_FILTERS, prof: ["ghost"] }, lists)).toEqual([]);
  });

  it("цалингийн chip-ийн текст", () => {
    expect(salaryChipLabel(2_000_000, 3_000_000)).toBe("2,000,000 – 3,000,000₮");
    expect(salaryChipLabel(null, 3_000_000)).toBe("3,000,000₮ хүртэл");
    expect(salaryChipLabel(null, null)).toBeNull();
  });

  it("шүүлт өөрчлөгдвөл эхний хуудас, цэвэрлэхэд таб/эрэмбэ хэвээр", () => {
    expect(withPageReset({ loc: ["bayanzurkh"] })).toEqual({ loc: ["bayanzurkh"], page: null });
    expect(withPageReset({ page: 3 })).toEqual({ page: 3 });
    expect(CLEAR_FILTERS_PATCH).not.toHaveProperty("tab");
    expect(CLEAR_FILTERS_PATCH).not.toHaveProperty("sort");
  });
});
