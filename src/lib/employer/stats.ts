/** Статистикийн тоо → текст (Emp-Stats). */
import { daysUntil, type DateInput } from "@/lib/format/date";

/** Өргөдөл / үзэлт, аравтын нэг орон («0.9%»). Үзэлтгүй бол «—». */
export function formatShare(applications: number, views: number): string {
  if (views <= 0) return "—";
  return `${(Math.round((applications / views) * 1000) / 10).toFixed(1)}%`;
}

/** Зар дуусахад үлдсэн: «24 хоног», «Өнөөдөр дуусна». */
export function remainingDays(expiresAt: string | null, now: DateInput): string {
  if (!expiresAt) return "—";
  const days = daysUntil(expiresAt, now);
  if (days < 0) return "Хугацаа дууссан";
  return days === 0 ? "Өнөөдөр дуусна" : `${days} хоног`;
}
