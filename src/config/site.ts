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

/**
 * Монголын Борлуулагчдын Холбоо (Gateway, хөл). `[..]` орлуулагчийг бодит утгаар солихгүй:
 * хаяг, он, имэйлийг Холбоо өгсний дараа энд л солино.
 */
export const association = {
  name: "Монголын Борлуулагчдын Холбоо",
  /** Gateway-ийн «Холбооны сайт руу орох», хөлийн «Холбооны сайт» (шинэ цонхонд). */
  url: "[ХОЛБООНЫ САЙТЫН ХАЯГ]",
  foundedYear: "[ҮҮСГЭСЭН ОН]",
  email: "[ИМЭЙЛ]",
  city: "Улаанбаатар хот",
} as const;

/** Маягтын хоосон талбарт харагдах жишээ (Dlg-Register, Emp-Register). Production-д ойлгомжтой жишээгээр солино. */
export const inputExamples = {
  fullName: "[ОВОГ НЭР]",
  organization: "[БАЙГУУЛЛАГЫН НЭР]",
  email: "[ИМЭЙЛ]",
} as const;

/** Күүкины мэдэгдлийг хаасныг санах cookie (хувийн мэдээлэлгүй, зөвхөн «1»). */
export const cookieNotice = {
  name: "hr_cookie_notice",
  maxAgeSeconds: 365 * 24 * 60 * 60,
} as const;
