/**
 * Амжилттай бичсэн хүсэлтийн дараа хүчингүй болгох нийтийн кэшийн шошго (`src/lib/data/public.ts`-ийн `cacheTag`).
 * BFF route дуудна: хаасан, засварласан зар нийтийн хуудсанд хуучнаараа үлдэхгүй.
 */
import type { MatchedOperation } from "@/lib/api/groups";

export function staleTags({ operation, params }: MatchedOperation): string[] {
  if (operation.method === "GET") return [];
  if (operation.group === "employerJobs") return ["jobs", "companies", ...(params.id ? [`job:${params.id}`] : [])];
  // Нэр, лого зар бүрийн карт, дэлгэрэнгүйд харагдана.
  if (operation.path.startsWith("/employer/org")) return ["jobs", "companies", "job"];
  // Админы шийдвэр зар нийтлэх, хаах, байгууллагын тэмдгийг өөрчилнө (гомдлоор байгууллага бүхэлдээ хаагдаж болно).
  if (/^\/admin\/(?:orgs|jobs|reports)\//.test(operation.path)) return ["jobs", "companies", "job"];
  return [];
}
