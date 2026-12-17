/**
 * Цалингийн текст: design/design-system/content.md «Цалин», components/SalaryRange/README.md.
 *
 * 4 хувилбар:
 * - доод + дээд → «2,500,000 – 3,500,000₮»
 * - зөвхөн доод → «1,800,000₮-аас»
 * - зөвхөн дээд → «3,000,000₮ хүртэл»
 * - тохиролцоно / хоосон → «Цалин тохиролцоно» (хугацаагүй)
 *
 * Мянгатыг таслалаар, мужид зайтай дундуур зураас (U+2013), ₮ тооны араас зайгүй.
 * `toLocaleString`/`Intl`-ээс хамаарахгүй (сервер, browser-ийн locale өөр байж болно).
 * 0, сөрөг, хоосон дүнг байхгүйд тооцно: «0 – 0₮» хэзээ ч гарахгүй.
 */

/**
 * Гэрээ (contracts/openapi.yaml): `period: "month" | "day"`. content.md: «/ сар», өдрийн ажилд «/ өдөр».
 * design/API-ENDPOINTS.md-д `hour` бий ч design-д харагдах хувилбар байхгүй тул оруулаагүй (D-002).
 */
export type SalaryPeriod = "month" | "day";

/**
 * API-ийн цалингийн хэлбэр: `{ min?, max?, negotiable, period }`. Мөнгө бүхэл тоо төгрөгөөр.
 * openapi-аас төрөл үүсгэсний дараа түүгээр солино.
 */
export interface Salary {
  min?: number | null;
  max?: number | null;
  negotiable: boolean;
  period: SalaryPeriod;
}

export const SALARY_NEGOTIABLE_TEXT = "Цалин тохиролцоно";

const PERIOD_TEXT: Record<SalaryPeriod, string> = {
  month: "/ сар",
  day: "/ өдөр",
};

const EN_DASH = "–";
const TUGRIK = "₮";

/** Эерэг, төгсгөлөг тоог бүхэл болгож буцаана. Бусад нь (0, сөрөг, NaN, null) байхгүй. */
function validAmount(value: number | null | undefined): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  const rounded = Math.round(value);
  return rounded > 0 ? rounded : undefined;
}

/** 2500000 → «2,500,000». Locale-ээс хамаарахгүй. */
export function formatTugrik(amount: number): string {
  const digits = String(Math.round(Math.abs(amount)));
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Хүчинтэй доод, дээд дүн. Доод нь дээдээс их бол сольж эрэмбэлнэ. */
export function normalizeSalaryRange(salary: Pick<Salary, "min" | "max">): { min?: number; max?: number } {
  const min = validAmount(salary.min);
  const max = validAmount(salary.max);
  if (min !== undefined && max !== undefined && min > max) {
    return { min: max, max: min };
  }
  return { min, max };
}

/** «Цалин тохиролцоно» эсэх: `negotiable` эсвэл хүчинтэй дүн байхгүй. */
export function isSalaryNegotiable(salary: Salary): boolean {
  if (salary.negotiable) return true;
  const { min, max } = normalizeSalaryRange(salary);
  return min === undefined && max === undefined;
}

/** Дүнгийн текст (`hr-salary__amount`). */
export function formatSalaryAmount(salary: Salary): string {
  if (isSalaryNegotiable(salary)) return SALARY_NEGOTIABLE_TEXT;
  const { min, max } = normalizeSalaryRange(salary);
  if (min !== undefined && max !== undefined) {
    return `${formatTugrik(min)} ${EN_DASH} ${formatTugrik(max)}${TUGRIK}`;
  }
  if (min !== undefined) return `${formatTugrik(min)}${TUGRIK}-аас`;
  return `${formatTugrik(max as number)}${TUGRIK} хүртэл`;
}

/** Хугацааны текст (`hr-salary__period`): «/ сар», өдрийн ажилд «/ өдөр». */
export function formatSalaryPeriod(period: SalaryPeriod): string {
  return PERIOD_TEXT[period] ?? PERIOD_TEXT.month;
}

export interface FormattedSalary {
  amount: string;
  /** Тохиролцоно үед байхгүй. */
  period?: string;
  negotiable: boolean;
}

/** SalaryRange-д: дүн, хугацаа, тохиролцоно эсэх. */
export function formatSalary(salary: Salary): FormattedSalary {
  const negotiable = isSalaryNegotiable(salary);
  return {
    amount: formatSalaryAmount(salary),
    period: negotiable ? undefined : formatSalaryPeriod(salary.period),
    negotiable,
  };
}

/** Нэг мөр текст (aria-label, мэдэгдэл): «2,500,000 – 3,500,000₮ / сар». */
export function formatSalaryText(salary: Salary): string {
  const { amount, period } = formatSalary(salary);
  return period ? `${amount} ${period}` : amount;
}
