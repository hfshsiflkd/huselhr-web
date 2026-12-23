"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { TabsNav, type TabsNavItem } from "@/components/ui/Tabs";
import { cx } from "@/lib/cx";
import s from "./Panel.module.css";

export interface DashboardShellProps {
  /** Цэсний нэр: «Миний самбар», «Ажил олгогчийн самбар». */
  label: string;
  items: TabsNavItem[];
  /** Таблетад таб хэлбэрээр харагдах тоо, бусад нь «Бусад (N)». */
  visibleCount: number;
  who: { name: string; initials: string; square?: boolean; detail: ReactNode; tag?: ReactNode };
  children: ReactNode;
}

/** Самбарын хүрээ: desktop босоо цэс, таблет табууд, утсанд «Хэсэг» сонгогч. Горилогч, ажил олгогч хоёул. */
export function DashboardShell({ label, items, visibleCount, who, children }: DashboardShellProps) {
  const path = usePathname();
  // Дэд хуудас (/employer/jobs/12/edit) хэсгийнхээ цэсийг идэвхтэй харуулна. Самбарын нүүр зөвхөн яг таарвал.
  const current = items.find((item) => item.href === path)?.href ?? items.slice(1).find((item) => path.startsWith(item.href + "/"))?.href ?? "";
  // Нуугдсан хэсэгт байхад «Бусад»-ын оронд урт нэр («Мэдээлэл солилцох») гардаг тул нарийн таблетад нэг таб багасгана.
  const tight = visibleCount > 4;
  const hidden = items.findIndex((item) => item.href === current) >= visibleCount;
  return (
    <div className={s.layout}>
      <aside className={"hr-card " + s.sidebar}>
        <div className={s.who}>
          <span aria-hidden className={cx(s.avatar, who.square && s.square)}>
            {who.initials}
          </span>
          <div className={s.grow}>
            <div className="body-strong">{who.name}</div>
            <div className={"caption " + s.muted}>{who.detail}</div>
            {who.tag && <div className={s.mt4}>{who.tag}</div>}
          </div>
        </div>
        <nav className="hr-tabs hr-tabs--vertical" aria-label={label}>
          {items.map(({ href, label: text, badge }) => (
            <Link key={href} className="hr-tab" href={href} aria-current={href === current ? "page" : undefined}>
              {text}
              {badge && <Badge {...badge} />}
            </Link>
          ))}
        </nav>
      </aside>
      <div className={cx(s.compact, tight && s.tight)}>
        <TabsNav label={label} currentHref={current} items={items} visibleCount={tight && hidden ? visibleCount - 1 : visibleCount} />
      </div>
      <div className={s.content}>{children}</div>
    </div>
  );
}
