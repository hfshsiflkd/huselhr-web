"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import * as RadixTabs from "@radix-ui/react-tabs";
import { ChevronDown } from "lucide-react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";
import { Badge, type BadgeProps } from "@/components/ui/Badge";
import { Menu } from "@/components/ui/Menu";

/**
 * Tabs (design-system/components/Tabs). Compound объект нь index.ts-д (директивгүй, Server Component-оос `Tabs.X`).
 *
 * 1) Нэг хуудас доторх агуулга солих (Radix Tabs): `role="tablist"` > `role="tab"` `aria-selected`,
 *    идэвхтэй табад tabindex 0, ←→ (босоод ↑↓), Home, End.
 *
 *   <Tabs.Root defaultValue="all">
 *     <Tabs.List label="Зарын төрөл">
 *       <Tabs.Tab value="all" count={18}>Бүх зар</Tabs.Tab>
 *       <Tabs.Tab value="intern" count={0} disabled>Дадлага</Tabs.Tab>
 *     </Tabs.List>
 *     <Tabs.Panel value="all">…</Tabs.Panel>
 *   </Tabs.Root>
 *
 *   Босоо (desktop самбарын цэс): `<Tabs.Root orientation="vertical">` → `hr-tabs--vertical`.
 *
 * 2) Самбарын хэсэг рүү шилжих (өөр хуудас): `TabsNav` (доор).
 */

type Orientation = "horizontal" | "vertical";
const OrientationContext = createContext<Orientation>("horizontal");

export interface TabsRootProps extends Omit<RadixTabs.TabsProps, "className" | "style" | "asChild" | "dir"> {
  orientation?: Orientation;
}

function Root({ orientation = "horizontal", ...rest }: TabsRootProps) {
  return (
    <OrientationContext.Provider value={orientation}>
      <RadixTabs.Root {...rest} orientation={orientation} />
    </OrientationContext.Provider>
  );
}

export interface TabsListProps {
  /** `aria-label`: «Зарын төрөл», «Миний самбар». */
  label: string;
  children: ReactNode;
}

function List({ label, children }: TabsListProps) {
  const orientation = useContext(OrientationContext);
  return (
    <RadixTabs.List aria-label={label} className={cx("hr-tabs", orientation === "vertical" && "hr-tabs--vertical")}>
      {children}
    </RadixTabs.List>
  );
}

type TabBadge = Pick<BadgeProps, "count" | "tone">;

/** Табын текстийн дараах тоо (`hr-tab__count`) эсвэл тэмдэг (Badge). Зай нь нэрийг «Бүх зар 18» болгоно. */
function TabExtra({ count, badge }: { count?: number; badge?: TabBadge }) {
  return (
    <>
      {count != null && (
        <>
          {" "}
          <span className="hr-tab__count">{count}</span>
        </>
      )}
      {badge && (
        <>
          {" "}
          <Badge count={badge.count} tone={badge.tone} />
        </>
      )}
    </>
  );
}

export interface TabsTabProps {
  value: string;
  disabled?: boolean;
  /** Мэдээллийн тоо (`hr-tab__count`). */
  count?: number;
  /** Үйлдэл хүлээж буй тоо (`hr-badge--unread`) эсвэл тоо (`hr-badge--count`). */
  badge?: TabBadge;
  children: ReactNode;
}

function Tab({ value, disabled, count, badge, children }: TabsTabProps) {
  return (
    <RadixTabs.Trigger value={value} disabled={disabled} className="hr-tab">
      {children}
      <TabExtra count={count} badge={badge} />
    </RadixTabs.Trigger>
  );
}

export interface TabsPanelProps {
  value: string;
  children: ReactNode;
}

/** `role="tabpanel"` (`aria-labelledby` таб). Design-д класс байхгүй. */
function Panel({ value, children }: TabsPanelProps) {
  return <RadixTabs.Content value={value}>{children}</RadixTabs.Content>;
}

export { Root, List, Tab, Panel };

/* ---------- Самбарын навигаци ---------- */

export interface TabsNavItem {
  href: string;
  label: string;
  count?: number;
  badge?: TabBadge;
}

/** Цэс, сонгогчийн мөрөнд тоог хаалтад: «Ирсэн санал (1)» (preview-ийн сонгогч). */
function itemText(item: TabsNavItem) {
  const n = item.badge?.count ?? item.count;
  return n != null ? `${item.label} (${n})` : item.label;
}

export interface TabsNavProps {
  /** `nav`-ийн нэр: «Ажил олгогчийн самбар». */
  label: string;
  items: TabsNavItem[];
  /** Одоогийн хэсэг (`aria-current="page"`). */
  currentHref: string;
  /**
   * Таб хэлбэрээр харуулах эхний хэсгийн тоо (таблетад 4); үлдсэн нь «Бусад ▾» цэсэнд.
   * Өгөөгүй бол бүгд таб.
   */
  visibleCount?: number;
  /** Утсанд (≤767px) табуудын оронд «Хэсэг: … ▾» сонгогч (`hr-tabs--collapse` + `hr-tabs-select`). */
  collapse?: boolean;
  /** Сонгогчийн нэр (`aria-label`). */
  selectLabel?: string;
}

/**
 * Самбарын хэсгүүд рүү шилжих холбоосууд (`nav` > `a.hr-tab`, идэвхтэйд `aria-current="page"`).
 * Багтахгүй хэсгүүд «Бусад ▾» (Menu = Radix DropdownMenu: ↑↓ Home End Enter Esc, фокус товч руу буцна).
 * Сонгосон хэсэг цэс дотор байвал «Бусад» товч тэр хэсгийн нэрийг харуулна (`is-current`).
 */
export function TabsNav({
  label,
  items,
  currentHref,
  visibleCount = items.length,
  collapse = true,
  selectLabel = "Самбарын хэсэг",
}: TabsNavProps) {
  const router = useRouter();
  const visible = items.slice(0, visibleCount);
  const overflow = items.slice(visibleCount);
  const currentInOverflow = overflow.find((item) => item.href === currentHref);

  return (
    <nav aria-label={label}>
      <div
        className={cx("hr-tabs", overflow.length > 0 && "hr-tabs--overflow", collapse && "hr-tabs--collapse")}
      >
        {visible.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="hr-tab"
            aria-current={item.href === currentHref ? "page" : undefined}
          >
            {item.label}
            <TabExtra count={item.count} badge={item.badge} />
          </Link>
        ))}
        {overflow.length > 0 && (
          <div className="hr-tabs__more">
            <Menu.Root modal={false}>
              <Menu.Trigger className={cx("hr-tab hr-tab--more", currentInOverflow && "is-current")}>
                {currentInOverflow ? (
                  <>
                    <span className="hr-sr">Бусад:</span> {currentInOverflow.label}
                  </>
                ) : (
                  `Бусад (${overflow.length})`
                )}
                <Icon icon={ChevronDown} />
              </Menu.Trigger>
              <Menu.Content>
                {overflow.map((item) => (
                  <Menu.LinkItem key={item.href} href={item.href} current={item.href === currentHref}>
                    {itemText(item)}
                  </Menu.LinkItem>
                ))}
              </Menu.Content>
            </Menu.Root>
          </div>
        )}
      </div>
      {collapse && (
        <label className="hr-tabs-select">
          <span className="hr-tabs-select__label">Хэсэг:</span>
          <span className="hr-select-wrap">
            {/* Uncontrolled: шилжилт дуустал сонгосон утга буцаж үсрэхгүй; хуудас солигдоход key-ээр шинэчлэгдэнэ. */}
            <select
              key={currentHref}
              className="hr-select"
              aria-label={selectLabel}
              defaultValue={currentHref}
              onChange={(event) => router.push(event.target.value)}
            >
              {items.map((item) => (
                <option key={item.href} value={item.href}>
                  {itemText(item)}
                </option>
              ))}
            </select>
            <Icon icon={ChevronDown} />
          </span>
        </label>
      )}
    </nav>
  );
}
