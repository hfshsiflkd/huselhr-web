import type { TabsNavItem } from "@/components/ui/Tabs";
import type { MeCounts } from "@/lib/api/schema";

/** Самбарын хэсгүүд. Тоо: зарын нийт (count), хариу хүлээж буй шинэ өргөдөл, уншаагүй мессеж (unread). */
export function employerSections(counts: MeCounts): TabsNavItem[] {
  const badge = (count?: number, tone: "count" | "unread" = "count") => (count ? { count, tone } : undefined);
  return [
    { href: "/employer", label: "Самбар" },
    { href: "/employer/post", label: "Зар оруулах" },
    { href: "/employer/jobs", label: "Ажлын зарууд", badge: badge(counts.jobs) },
    { href: "/employer/applications", label: "Ирсэн өргөдөл", badge: badge(counts.applicationsNew, "unread") },
    { href: "/employer/pool", label: "Горилогчийн сан" },
    { href: "/employer/stats", label: "Статистик" },
    { href: "/employer/messages", label: "Мэдээлэл солилцох", badge: badge(counts.messagesUnread, "unread") },
    { href: "/employer/org", label: "Байгууллага" },
    { href: "/employer/contract", label: "Гэрээ, төлбөр" },
    { href: "/employer/extra", label: "Нэмэлт үйлчилгээ" },
  ];
}
