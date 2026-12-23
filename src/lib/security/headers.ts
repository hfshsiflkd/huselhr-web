/**
 * Аюулгүй байдлын HTTP толгойнууд (`next.config.ts`). Шийдвэр: D-017.
 *
 * CSP nonce-гүй: сайт Cache Components-ийн статик shell-тэй, build үед бэлдсэн HTML-д хүсэлт бүрийн nonce орох боломжгүй
 * (node_modules/next/dist/docs/app/guides/content-security-policy.md «PPR is incompatible»). Тиймээс Next.js-ийн дотоод
 * inline script-д `'unsafe-inline'` хэрэгтэй. Гадны script, холболт, frame, form бүгд хаалттай хэвээр.
 */
interface SecurityHeaderOptions {
  /** `next dev`: React-ийн алдааны мэдээлэл `eval`, HMR нь WebSocket хэрэглэдэг. */
  development?: boolean;
  /** Vercel preview: сэтгэгдэл бичих toolbar (vercel.live). Production-д хэзээ ч нэмэхгүй. */
  vercelPreview?: boolean;
  /** Сайт HTTPS-ээр ажилладаг. Локал http дээр Safari бүх файлыг https болгож эвддэг тул асаахгүй. */
  https?: boolean;
}

const VERCEL_TOOLBAR: Record<string, string[]> = {
  "script-src": ["https://vercel.live"],
  "style-src": ["https://vercel.live"],
  "connect-src": ["https://vercel.live", "wss://ws-us3.pusher.com"],
  "img-src": ["https://vercel.live", "https://vercel.com"],
  "font-src": ["https://vercel.live", "https://assets.vercel.com"],
  "frame-src": ["https://vercel.live"],
};

export function contentSecurityPolicy({ development, vercelPreview, https }: SecurityHeaderOptions = {}): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(development ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...(development ? ["ws:"] : [])],
    "frame-src": vercelPreview ? [] : ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  if (vercelPreview) for (const [name, sources] of Object.entries(VERCEL_TOOLBAR)) directives[name].push(...sources);
  const policy = Object.entries(directives).map(([name, sources]) => `${name} ${sources.join(" ")}`);
  if (https) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

export function securityHeaders(options: SecurityHeaderOptions = {}): { key: string; value: string }[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    ...(options.https ? [{ key: "Strict-Transport-Security", value: "max-age=63072000" }] : []),
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=()" },
    // CSP `frame-ancestors`-ийг мэдэхгүй хуучин хөтөчид.
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}
