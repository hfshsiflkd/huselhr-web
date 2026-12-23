import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  CircleHelp,
  House,
  Inbox,
  Info,
  LayoutDashboard,
  ListChecks,
  Lock,
  Plus,
  User,
} from "lucide-react";
import { contactInfo } from "@/config/legal";
import { association } from "@/config/site";

/**
 * Сайтын навигацийн холбоосууд. Хаяг нь design/screens.json-ийн route-ууд.
 * Текст нь artboard-тай үгчлэн ижил.
 */

export interface NavLink {
  label: string;
  href: string;
}

/** Толгойн үндсэн цэс (≥1100px). Pub-Home-D, Sys-404-D. */
export const mainNav: NavLink[] = [
  { label: "Ажлын зар", href: "/" },
  { label: "Ажил олгогчид", href: "/employers" },
  { label: "Үйлчилгээ", href: "/services" },
  { label: "Бидний тухай", href: "/about" },
];

/** Нэвтрэх: phase 4-т Dlg-Login цонх болно. Түр зуур Sys-Auth хуудас руу. */
export const loginHref = "/login";
export const postJobHref = "/employer/post";
/** Бүртгүүлэх: phase 4-т Dlg-Register цонх болно. */
export const registerHref = "/login?mode=register";

export interface FooterColumn {
  title: string;
  /** `text`: холбоосгүй мөр. `external`: шинэ цонхонд, дүрс ба «(шинэ цонх)» тайлбартай. */
  links: Array<(NavLink & { external?: true }) | { label: string; text: true }>;
}

/** Хөлийн 4 багана (Sys-404-D). */
export const footerColumns: FooterColumn[] = [
  {
    title: "Ажил горилогчид",
    links: [
      { label: "Ажлын зар хайх", href: "/" },
      { label: "Товч бүртгүүлэх", href: "/me" },
      { label: "Бүрэн анкет бөглөх", href: "/me/anket" },
      { label: "Хөдөлмөр зуучлалын тусгай үйлчилгээ", href: "/special-services" },
    ],
  },
  {
    title: "Ажил олгогчид",
    links: [
      { label: "Зар оруулах", href: postJobHref },
      { label: "Горилогчийн сангаас хайх", href: "/employer/pool" },
      { label: "Байгууллага бүртгүүлэх", href: "/employer/org" },
      { label: "Үйлчилгээ", href: "/services" },
    ],
  },
  {
    title: "ХҮСЭЛ HR",
    links: [
      { label: "Бидний тухай", href: "/about" },
      { label: "Гэрээ, үйлчилгээний нөхцөл", href: "/contracts" },
      { label: "Нууцлалын бодлого", href: "/privacy" },
      { label: "Тусламж, санал хүсэлт", href: "/about?help=1" },
    ],
  },
  {
    title: "Холбоо барих",
    links: [
      { label: contactInfo.email, href: `mailto:${contactInfo.email}` },
      { label: contactInfo.phone, text: true },
      { label: contactInfo.facebook, href: contactInfo.facebook.startsWith("https://") ? contactInfo.facebook : "#" },
      { label: "Холбооны сайт", href: association.url, external: true },
    ],
  },
];

/** Уншаагүйн тоо нь өгөгдөл тул энд биш, TabBar-ийн `badges` prop-оор ирнэ. */
export interface TabBarItem extends NavLink {
  icon: LucideIcon;
}

/**
 * Утасны доод цэс (≤767px). D-001: 5 дахь «Цэс» нь эдгээрийн дараа TabBar дотор нэмэгдэнэ.
 * Хаяг нь тухайн хэрэглэгчийн төрлийн (зочин, горилогч, ажил олгогч) artboard-аас.
 */
export const tabBars = {
  guest: [
    { label: "Нүүр", href: "/", icon: House },
    { label: "Хадгалсан", href: "/me/saved", icon: Bookmark },
    { label: "Зар оруулах", href: postJobHref, icon: Plus },
    { label: "Нэвтрэх", href: loginHref, icon: User },
  ],
  seeker: [
    { label: "Нүүр", href: "/", icon: House },
    { label: "Хадгалсан", href: "/me/saved", icon: Bookmark },
    { label: "Мэдэгдэл", href: "/me/alerts", icon: Bell },
    { label: "Миний", href: "/me", icon: User },
  ],
  employer: [
    { label: "Нүүр", href: "/", icon: House },
    { label: "Зарууд", href: "/employer/jobs", icon: Briefcase },
    { label: "Өргөдөл", href: "/employer/applications", icon: Inbox },
    { label: "Самбар", href: "/employer", icon: LayoutDashboard },
  ],
} satisfies Record<string, TabBarItem[]>;

export type TabBarRole = keyof typeof tabBars;

export interface MenuSheetLink extends NavLink {
  icon: LucideIcon;
}

/** Цэсний Sheet-ийн нийтийн холбоосууд (Dlg-Menu-M). Нэвтэрсэн хэрэглэгчийн хэсгүүдийг MenuSheet нэмнэ (D-009, D-011). */
export const menuSheetLinks: MenuSheetLink[] = [
  { label: "Ажлын зар", href: "/", icon: Briefcase },
  { label: "Ажил олгогчид", href: "/employers", icon: Building2 },
  { label: "Үйлчилгээ", href: "/services", icon: ListChecks },
  { label: "Хөдөлмөр зуучлалын тусгай үйлчилгээ", href: "/special-services", icon: Lock },
  { label: "Бидний тухай", href: "/about", icon: Info },
  { label: "Тусламж, санал хүсэлт", href: "/about?help=1", icon: CircleHelp },
];
