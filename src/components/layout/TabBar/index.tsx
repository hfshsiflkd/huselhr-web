"use client";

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
  /** Уншаагүйн тоо, href-ээр («/me/alerts»: 3). 0 бол тэмдэг гарахгүй. */
  badges?: Readonly<Record<string, number>>;
  /** D-001: 5 дахь «Цэс» (TabBarMenuButton-ийг Sheet.Trigger болгон өгнө). */
  menu?: ReactNode;
}

/** Утасны доод цэс (≤767px). Tablet, desktop дээр нуугдана. */
export function TabBar({ role, badges, menu }: TabBarProps) {
  const pathname = usePathname();
  const items = tabBars[role];
  const hrefs = items.map((item) => item.href);
  return (
    <nav className={styles.bar} aria-label="Доод цэс">
      {items.map(({ label, href, icon }) => {
        const badge = badges?.[href] ?? 0;
        return (
          <Link
            key={href}
            href={href}
            className={styles.item}
            aria-current={isCurrentPath(pathname, href, hrefs) ? "page" : undefined}
            aria-label={badge ? `${label}, ${formatBadgeCount(badge)} уншаагүй` : undefined}
          >
            <Icon icon={icon} size={20} />
            <span>{label}</span>
            {badge ? <Badge count={badge} tone="unread" decorative /> : null}
          </Link>
        );
      })}
      {menu}
    </nav>
  );
}
