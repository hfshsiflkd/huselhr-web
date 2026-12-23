import { Building2, FileText, Flag, LayoutDashboard, Lock, MessageCircle, Users, type LucideIcon } from "lucide-react";
import type { AdminSummary } from "@/lib/api/schema";
import { SECTIONS } from "@/lib/admin/queue";

export interface AdminNavItem {
  /** `null`: «Хэрэглэгчид», дизайн ба гэрээ нь хараахан байхгүй (D-014). */
  href: string | null;
  label: string;
  icon: LucideIcon;
  count?: number;
}

/** Админы цэс. Тоо: хийх ажлын тоо (`/admin/queue` summary). */
export function adminNav(summary?: AdminSummary): AdminNavItem[] {
  const section = (type: keyof typeof SECTIONS, icon: LucideIcon, count?: number) => ({ href: SECTIONS[type].path, label: SECTIONS[type].label, icon, count });
  return [
    { href: "/admin", label: "Өнөөдрийн ажил", icon: LayoutDashboard },
    section("org_verification", Building2, summary?.orgs.pending),
    section("job_review", FileText, summary?.jobs.pending),
    section("report", Flag, summary?.reports.new),
    section("message", MessageCircle, summary?.messages.unanswered),
    section("special_request", Lock, summary?.specialRequests.active),
    { href: null, label: "Хэрэглэгчид", icon: Users },
  ];
}
