/**
 * Нүүрийн шүүлтүүрийн URL төлөв (nuqs). Server Component (`loadJobFilters`) ба client (`useJobFilters`) хоёулаа
 * эндээс уншина: түлхүүр, анхдагч утга нэг газарт.
 *
 *   /?q=&loc=bayanzurkh,songinokhairkhan&prof=sales-rep&lvl=&type=daily&salaryMin=&salaryMax=&quick=urgent&tab=new&sort=salary&page=2
 *
 * Хувийн мэдээлэл URL-д орохгүй (PLAN 3): зөвхөн ангиллын id, түлхүүр үг, цалингийн муж.
 */
import {
  createLoader,
  createSerializer,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  type inferParserType,
} from "nuqs/server";
import type { QueryOf } from "@/lib/api/queries/types";

export const JOB_TABS = ["all", "new", "daily", "internship"] as const;
export const JOB_SORTS = ["newest", "salary"] as const;
export type JobTab = (typeof JOB_TABS)[number];
export type JobSort = (typeof JOB_SORTS)[number];

/** Түлхүүр үгийн дээд урт (гэрээ: `q.maxLength`). */
export const Q_MAX = 100;

const idList = parseAsArrayOf(parseAsString).withDefault([]);

/**
 * URL-ийн түлхүүрүүд. `prof` (ажил мэргэжил)-ийг промптын жагсаалтад нэмсэн: шүүлтүүрийн багана, Sheet-д бий.
 * `type` = ажлын цаг (`schedules`).
 */
export const jobFilterParsers = {
  q: parseAsString.withDefault(""),
  loc: idList,
  prof: idList,
  lvl: idList,
  type: idList,
  salaryMin: parseAsInteger,
  salaryMax: parseAsInteger,
  quick: idList,
  tab: parseAsStringLiteral(JOB_TABS).withDefault("all"),
  sort: parseAsStringLiteral(JOB_SORTS).withDefault("newest"),
  page: parseAsInteger.withDefault(1),
};

export type JobFilters = inferParserType<typeof jobFilterParsers>;
export type JobFilterPatch = Partial<{ [K in keyof JobFilters]: JobFilters[K] | null }>;

/** Олон утгатай шүүлтүүрийн түлхүүр (checkbox бүлэг, chip). */
export const LIST_KEYS = ["prof", "loc", "lvl", "type", "quick"] as const;
export type ListKey = (typeof LIST_KEYS)[number];

export const loadJobFilters = createLoader(jobFilterParsers);
const serialize = createSerializer(jobFilterParsers);

export const DEFAULT_JOB_FILTERS: JobFilters = loadJobFilters({});

function cleanIds(ids: readonly string[]): string[] {
  return [...new Set(ids.map((id) => id.trim()).filter((id) => /^[a-z0-9-]{1,64}$/.test(id)))];
}

function cleanMoney(value: number | null): number | null {
  if (value === null || !Number.isFinite(value) || value < 0) return null;
  return Math.min(Math.trunc(value), 1_000_000_000);
}

/** URL-аас ирсэн утгыг цэвэрлэнэ: давхардал, буруу id, сөрөг цалин, хуудас < 1, урт түлхүүр үг. */
export function normalizeJobFilters(raw: JobFilters): JobFilters {
  return {
    q: raw.q.trim().slice(0, Q_MAX),
    loc: cleanIds(raw.loc),
    prof: cleanIds(raw.prof),
    lvl: cleanIds(raw.lvl),
    type: cleanIds(raw.type),
    quick: cleanIds(raw.quick),
    salaryMin: cleanMoney(raw.salaryMin),
    salaryMax: cleanMoney(raw.salaryMax),
    tab: raw.tab,
    sort: raw.sort,
    page: Number.isFinite(raw.page) && raw.page >= 1 ? Math.min(Math.trunc(raw.page), 10_000) : 1,
  };
}

export type ListJobsQuery = QueryOf<"/jobs">;

/** URL төлөв → `GET /jobs` query (анхдагч утгыг илгээхгүй: кэшийн түлхүүр тогтвортой). */
export function toJobsQuery(filters: JobFilters): ListJobsQuery {
  const query: ListJobsQuery = {};
  if (filters.q) query.q = filters.q;
  if (filters.loc.length) query.location = filters.loc;
  if (filters.prof.length) query.profession = filters.prof;
  if (filters.lvl.length) query.level = filters.lvl;
  if (filters.type.length) query.schedule = filters.type;
  if (filters.quick.length) query.quick = filters.quick;
  if (filters.salaryMin !== null) query.salaryMin = filters.salaryMin;
  if (filters.salaryMax !== null) query.salaryMax = filters.salaryMax;
  if (filters.tab !== "all") query.tab = filters.tab;
  if (filters.sort !== "newest") query.sort = filters.sort;
  if (filters.page > 1) query.page = filters.page;
  return query;
}

/** «Шүүлтүүр (2)»: сонгосон ангилал бүр 1, цалингийн муж 1. Таб, эрэмбэ, түлхүүр үг тооцохгүй. */
export function countActiveFilters(filters: Pick<JobFilters, ListKey | "salaryMin" | "salaryMax">): number {
  const lists = LIST_KEYS.reduce((sum, key) => sum + filters[key].length, 0);
  return lists + (filters.salaryMin !== null || filters.salaryMax !== null ? 1 : 0);
}

/** Шүүлт өөрчлөгдвөл эхний хуудас руу (page-ийг URL-аас хасна). */
export function withPageReset(patch: JobFilterPatch): JobFilterPatch {
  return "page" in patch ? patch : { ...patch, page: null };
}

/** Бүх шүүлт, түлхүүр үгийг цэвэрлэх (таб, эрэмбэ хэвээр). */
export const CLEAR_FILTERS_PATCH: JobFilterPatch = {
  q: null,
  loc: null,
  prof: null,
  lvl: null,
  type: null,
  quick: null,
  salaryMin: null,
  salaryMax: null,
  page: null,
};

/** Нүүрийн холбоос (`/?tab=new&page=2`): одоогийн төлөв дээр patch нэмнэ. Анхдагч утгыг URL-д бичихгүй. */
export function jobFiltersHref(filters: JobFilters, patch: JobFilterPatch = {}): string {
  const next = { ...filters, ...patch };
  const search = serialize({
    ...next,
    q: next.q || null,
    tab: next.tab === "all" ? null : next.tab,
    sort: next.sort === "newest" ? null : next.sort,
    page: next.page && next.page > 1 ? next.page : null,
  });
  return search ? `/${search}` : "/";
}

/** Сарын цалингийн chip: «5,000,000₮-өөс дээш», «3,000,000₮ хүртэл», «2,000,000 – 3,000,000₮». */
export function salaryChipLabel(min: number | null, max: number | null): string | null {
  const fmt = (n: number) => String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (min !== null && max !== null) return `${fmt(min)} – ${fmt(max)}₮`;
  if (min !== null) return `${fmt(min)}₮-өөс дээш`;
  if (max !== null) return `${fmt(max)}₮ хүртэл`;
  return null;
}

export interface FilterChip {
  /** React key, хасах үйлдлийн түлхүүр. */
  key: string;
  label: string;
  /** Энэ chip-ийг хасах patch. */
  remove: JobFilterPatch;
}

type LabelLists = Record<ListKey, readonly { id: string; label: string }[]>;

/**
 * Сонгосон шүүлтийн chip-үүд (Pub-Home «Худалдааны төлөөлөгч ×», Pub-Home-Empty «5,000,000₮-өөс дээш ×»).
 * Дараалал: мэргэжил, байршил, түвшин, ажлын цаг, шуурхай шүүлт, цалин.
 */
export function filterChips(filters: JobFilters, lists: LabelLists): FilterChip[] {
  const chips: FilterChip[] = [];
  for (const key of LIST_KEYS) {
    for (const id of filters[key]) {
      const label = lists[key].find((item) => item.id === id)?.label;
      if (!label) continue;
      const rest = filters[key].filter((value) => value !== id);
      chips.push({ key: `${key}:${id}`, label, remove: { [key]: rest.length ? rest : null } });
    }
  }
  const salary = salaryChipLabel(filters.salaryMin, filters.salaryMax);
  if (salary) chips.push({ key: "salary", label: salary, remove: { salaryMin: null, salaryMax: null } });
  return chips;
}
