/**
 * Огноо, цагийн формат (design/design-system/content.md «Огноо, цаг»). Бүх тооцоо Улаанбаатарын цагаар
 * (UTC+8, зуны цаггүй), серверийн цагийн бүсээс үл хамаарна. API огноо ISO 8601 (`2026-12-16T09:00:00+08:00`).
 */

/** Улаанбаатар: UTC+8 (2017 оноос хойш зуны цаг хэрэглэдэггүй). */
const UB_OFFSET_MS = 8 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type DateInput = string | number | Date;

function toDate(value: DateInput): Date {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError(`Огноо буруу: ${String(value)}`);
  return date;
}

interface UbParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** Улаанбаатарын хуанлийн өдрийн дугаар (эриний 1970-01-01-ээс). */
  dayIndex: number;
}

function ubParts(value: DateInput): UbParts {
  const shifted = new Date(toDate(value).getTime() + UB_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    dayIndex: Math.floor(shifted.getTime() / DAY_MS),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 2026.12.15 */
export function formatDate(value: DateInput): string {
  const p = ubParts(value);
  return `${p.year}.${pad(p.month)}.${pad(p.day)}`;
}

/** 1970.01.01 нь пүрэв гараг. */
const WEEKDAYS = ["Пүрэв", "Баасан", "Бямба", "Ням", "Даваа", "Мягмар", "Лхагва"] as const;

/** «Пүрэв» (Улаанбаатарын цагаар). */
export function formatWeekday(value: DateInput): string {
  return WEEKDAYS[((ubParts(value).dayIndex % 7) + 7) % 7];
}

/** 10:00 (24 цаг) */
export function formatTime(value: DateInput): string {
  const p = ubParts(value);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** 2026.12.20 · 10:00 */
export function formatDateTime(value: DateInput): string {
  return `${formatDate(value)} · ${formatTime(value)}`;
}

/** `value`-ээс `now` хүртэлх хуанлийн өдрийн зөрүү (Улаанбаатарын цагаар). Ирээдүй бол сөрөг. */
export function calendarDaysAgo(value: DateInput, now: DateInput = new Date()): number {
  return ubParts(now).dayIndex - ubParts(value).dayIndex;
}

/**
 * Нийтэлсэн огноо: Өнөөдөр / Өчигдөр / N хоногийн өмнө (2–6) / 2026.12.15 (7+).
 * Ирээдүйн огноо (цагийн зөрүү) «Өнөөдөр».
 */
export function formatRelativeDate(value: DateInput, now: DateInput = new Date()): string {
  const days = calendarDaysAgo(value, now);
  if (days <= 0) return "Өнөөдөр";
  if (days === 1) return "Өчигдөр";
  if (days < 7) return `${days} хоногийн өмнө`;
  return formatDate(value);
}

/** «Өнөөдөр 08:14», «Өчигдөр 18:30», эсвэл «2026.12.15 · 10:12». */
export function formatRelativeDateTime(value: DateInput, now: DateInput = new Date()): string {
  const days = calendarDaysAgo(value, now);
  if (days <= 0) return `Өнөөдөр ${formatTime(value)}`;
  if (days === 1) return `Өчигдөр ${formatTime(value)}`;
  return formatDateTime(value);
}

/** Дуусах хүртэлх хуанлийн өдөр (өнөөдөр дуусвал 0, дууссан бол сөрөг). */
export function daysUntil(value: DateInput, now: DateInput = new Date()): number {
  return -calendarDaysAgo(value, now);
}

/**
 * Дуусах хугацаа: «2027.01.14 хүртэл (29 хоног)» / «Өнөөдөр дуусна» / «Хугацаа дууссан».
 * Өнөөдөр дуусах ч цаг нь өнгөрсөн бол «Хугацаа дууссан».
 */
export function formatDeadline(value: DateInput, now: DateInput = new Date()): string {
  const end = toDate(value);
  const current = toDate(now);
  if (end.getTime() <= current.getTime()) return "Хугацаа дууссан";
  const days = daysUntil(end, current);
  if (days <= 0) return "Өнөөдөр дуусна";
  return `${formatDate(end)} хүртэл (${days} хоног)`;
}

/** Хүлээсэн хугацаа (админ дараалал): «40 мин», «2 цаг», «3 хоног». */
export function formatElapsed(value: DateInput, now: DateInput = new Date()): string {
  return formatMinutes(Math.max(0, Math.floor((toDate(now).getTime() - toDate(value).getTime()) / 60_000)));
}

/** «40 мин», «5 цаг», «3 хоног» (2 хоногоос цааш хоногоор). */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} цаг`;
  return `${Math.floor(hours / 24)} хоног`;
}
