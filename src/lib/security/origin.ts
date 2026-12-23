/**
 * CSRF хамгаалалт (D-020). Browser бичих хүсэлт бүрт `Origin` ба (шинэ хувилбарууд) `Sec-Fetch-Site` илгээдэг,
 * хуудасны код эдгээрийг өөрчилж чадахгүй. Өөр домэйноос ирсэн бичих хүсэлтийг BFF backend рүү дамжуулахгүй.
 * Хоёулаа байхгүй бол browser биш (curl, тест): хэрэглэгчийн cookie хулгайлагдах замгүй тул зөвшөөрнө.
 */
export function isCrossSiteWrite(request: Request): boolean {
  if (request.method === "GET" || request.method === "HEAD") return false;
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  return !URL.canParse(origin) || new URL(origin).host !== host;
}
