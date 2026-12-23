"use client";

import Link from "next/link";
import type { ComponentPropsWithRef, ReactNode } from "react";
import * as RadixMenu from "@radix-ui/react-dropdown-menu";
import type { LucideIcon } from "lucide-react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";

/**
 * Үйлдлийн цэс (design-system/components/Menu): зарын ⋯ цэс, хэрэглэгчийн цэс. Radix DropdownMenu:
 * нээх товчинд `aria-haspopup="menu"` `aria-expanded`, ↑↓ Home End, Enter/Space сонгоно, Esc хааж фокусыг товч руу буцаана.
 *
 *   <Menu.Root>
 *     <Menu.Trigger asChild><IconButton icon={Ellipsis} label="Зарын үйлдэл" /></Menu.Trigger>
 *     <Menu.Content label="Зарын үйлдэл">
 *       <Menu.Item icon={Pencil} onSelect={edit}>Засах</Menu.Item>
 *       <Menu.Separator />
 *       <Menu.Item icon={CircleX} tone="danger" onSelect={askClose}>Хаах (ажилтнаа авсан)</Menu.Item>
 *     </Menu.Content>
 *   </Menu.Root>
 *
 * Аюултай үйлдэл хамгийн доор, тусгаарлагчийн дараа, ConfirmDialog-оор баталгаажина (Menu README).
 */

/**
 * `modal` үед Radix хуудсыг `aria-hidden` болгодог ч доторх нь фокуслагдах хэвээр (axe `aria-hidden-focus`). Цэс нь
 * цонх биш тул non-modal: Tab, ↑↓, Esc, гадуур дарж хаах нь хэвээр.
 */
function Root({ modal = false, ...props }: RadixMenu.DropdownMenuProps) {
  return <RadixMenu.Root {...props} modal={modal} />;
}

/** `asChild`-аар IconButton эсвэл Button-ийг ороно. */
const Trigger = RadixMenu.Trigger;

export interface MenuContentProps
  extends Omit<
    ComponentPropsWithRef<typeof RadixMenu.Content>,
    "className" | "style" | "asChild" | "children" | "aria-label" | "aria-labelledby"
  > {
  /** Цэсний нэр (`aria-label`). Өгөхгүй бол нээх товчны нэрээр нэрлэгдэнэ. */
  label?: string;
  /** `hr-menu`-ийн өмнөх хэсэг, жишээ нь хэрэглэгчийн цэсний `Menu.Header`. */
  header?: ReactNode;
  children: ReactNode;
}

/** `hr-popover` (`role="menu"`) → `hr-menu`. Анхдагч байрлал: товчны доор, баруун ирмэгээр, 4px зайтай. */
function Content({
  label,
  header,
  align = "end",
  sideOffset = 4,
  collisionPadding = 8,
  children,
  ...rest
}: MenuContentProps) {
  const naming = label ? { "aria-label": label, "aria-labelledby": undefined } : {};
  return (
    <RadixMenu.Portal>
      <RadixMenu.Content
        {...rest}
        {...naming}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className="hr-popover hr-x-layer"
      >
        {header}
        <div className="hr-menu">{children}</div>
      </RadixMenu.Content>
    </RadixMenu.Portal>
  );
}

/** Хэрэглэгчийн цэсний толгой: нэр ба үүрэг («Ажил горилогч»). */
function Header({ title, hint }: { title: ReactNode; hint?: ReactNode }) {
  return (
    <div className="hr-x-menu-head">
      <div className="body-strong">{title}</div>
      {hint && <div className="hr-hint">{hint}</div>}
    </div>
  );
}

interface ItemLookProps {
  /** 16px, `muted` (bundle.css). */
  icon?: LucideIcon;
  children: ReactNode;
}

export interface MenuItemProps
  extends ItemLookProps,
    Omit<ComponentPropsWithRef<typeof RadixMenu.Item>, "className" | "style" | "asChild" | "children"> {
  /** `danger`: Хаах, Устгах (`hr-menu__item--danger`). */
  tone?: "default" | "danger";
}

/**
 * `<button class="hr-menu__item" role="menuitem">`. `onSelect` дараа цэс хаагдана.
 * Боломжгүй үйлдлийг нуухгүй, `disabled` болгоно (шалтгааныг тайлбар текстээр, `aria-describedby`).
 */
function Item({ icon, tone = "default", disabled, children, ...rest }: MenuItemProps) {
  return (
    <RadixMenu.Item {...rest} disabled={disabled} asChild>
      <button
        type="button"
        className={cx("hr-menu__item", tone === "danger" && "hr-menu__item--danger")}
        disabled={disabled}
      >
        {icon && <Icon icon={icon} />}
        {children}
      </button>
    </RadixMenu.Item>
  );
}

export interface MenuLinkItemProps
  extends ItemLookProps,
    Omit<ComponentPropsWithRef<typeof Link>, "className" | "style" | "children" | "onSelect"> {
  /** Одоогийн хуудас: `aria-current="page"` (bundle.css тодруулна). */
  current?: boolean;
  onSelect?: (event: Event) => void;
}

/** Хуудас руу шилжих мөр (`<a class="hr-menu__item">`, next/link). */
function LinkItem({ icon, current, onSelect, children, ...rest }: MenuLinkItemProps) {
  return (
    <RadixMenu.Item onSelect={onSelect} asChild>
      <Link {...rest} className="hr-menu__item" aria-current={current ? "page" : undefined}>
        {icon && <Icon icon={icon} />}
        {children}
      </Link>
    </RadixMenu.Item>
  );
}

/** `hr-menu__sep` (`role="separator"`). */
function Separator() {
  return <RadixMenu.Separator className="hr-menu__sep" />;
}

export { Root, Trigger, Content, Header, Item, LinkItem, Separator };
