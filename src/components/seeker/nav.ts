import type { MeCounts } from "@/lib/api/schema";
import type { TabsNavItem } from "@/components/ui/Tabs";
export function sections(counts: MeCounts): TabsNavItem[] {
  const badge = (count?: number, tone: "count" | "unread" = "count") => (count ? { count, tone } : undefined);
  return [
    { href: "/me", label: "Тойм" },
    { href: "/me/anket", label: "Миний анкет" },
    { href: "/me/matches", label: "Танд тохирох зар", badge: badge(counts.matches) },
    { href: "/me/offers", label: "Ирсэн санал", badge: badge(counts.offersNew, "unread") },
    { href: "/me/applications", label: "Илгээсэн өргөдөл", badge: badge(counts.applications) },
    { href: "/me/saved", label: "Хадгалсан зар", badge: badge(counts.saved) },
    { href: "/me/alerts", label: "Зарын мэдэгдэл", badge: badge(counts.alerts) },
    { href: "/me/settings", label: "Тохиргоо" },
  ];
}
