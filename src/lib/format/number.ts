/** 1284 → «1,284» (locale-ээс хамаарахгүй). */
export function formatNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
