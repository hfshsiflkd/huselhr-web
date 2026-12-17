/**
 * Сайтын түвшний тохиргоо ба тугууд.
 * Туг бүрийн шийдвэр: docs/DECISIONS.md
 */
export const siteConfig = {
  /**
   * D-001: утсанд (≤767px) толгойн цэсний товч гаргахгүй. Доод цэсний 5 дахь «Цэс» нь
   * цэсний Sheet-ийг нээнэ (Pub-Home-M). `false` бол artboard-ын толгойн товч руу буцна.
   */
  mobileMenuInTabBar: true,
} as const;
