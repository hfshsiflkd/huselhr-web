"use client";

import { useAuth } from "@/components/auth/context";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Badge, formatBadgeCount } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { isCurrentPath } from "@/components/layout/isCurrentPath";
import { tabBars, type TabBarRole } from "@/config/nav";
import styles from "./TabBar.module.css";

export interface TabBarProps {
  /**
   * Хэрэглэгчийн төрөл: зүйлсийг `config/nav.ts`-аас энд (client талд) авна. Lucide icon нь функц тул
   * Server Component-оос дамжуулах боломжгүй.
   */
  role: TabBarRole;
  /** Уншаагүйн тоо, href-ээр («/me/alerts»: 3). 0 бол тэмдэг гарахгүй. Анхдагч нь session-ий тоолуур. */
  badges?: Readonly<Record<string, number>>;
  /** D-001: 5 дахь «Цэс» (TabBarMenuButton-ийг Sheet.Trigger болгон өгнө). */
  menu?: ReactNode;
}

/** Утасны доод цэс (≤767px). Tablet, desktop дээр нуугдана. */
export function TabBar({ role, badges, menu }: TabBarProps) {
  const pathname = usePathname();
  const auth = useAuth();
  const current = auth?.user?.role;
  // Seeker-*-M: «Мэдэгдэл» дээр толгойн хонхтой ижил тоо. Ажил олгогчийн доод цэсэнд тоо байхгүй (Emp-*-M).
  const counts = badges ?? (current === "seeker" ? { "/me/alerts": auth!.user!.counts.notificationsUnread } : undefined);
  const items = tabBars[current === "employer" || current === "seeker" ? current : role];
  const hrefs = items.map((item) => item.href);
  // Зар, байгууллагын хуудас «Нүүр»-т хамаарна (Pub-Job-M, Pub-Company-M).
  const section = /^\/(jobs|companies)\//.test(pathname) ? "/" : undefined;
  return (
    <nav className={styles.bar} aria-label="Доод цэс">
      {items.map(({ label, href, icon }) => {
        const badge = counts?.[href] ?? 0;
        return (
          <Link
            key={href}
            href={href}
            onClick={
              href === "/login" && auth
                ? (e) => {
                    e.preventDefault();
                    void auth.login();
                  }
                : undefined
            }
            className={styles.item}
            aria-current={isCurrentPath(pathname, href, hrefs) ? "page" : href === section ? "true" : undefined}
          >
            <Icon icon={icon} size={20} />
            <span>
              {label}
              {badge ? <span className="hr-sr">, {formatBadgeCount(badge)} уншаагүй</span> : null}
            </span>
            {badge ? <Badge count={badge} tone="unread" decorative /> : null}
          </Link>
        );
      })}
      {menu}
    </nav>
  );
}
