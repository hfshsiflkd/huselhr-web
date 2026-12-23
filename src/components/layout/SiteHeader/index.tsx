"use client";
import { LoginLink, useAuth } from "@/components/auth/context";
import { Menu as Dropdown } from "@/components/ui/Menu";
import { dashboards, safeNext } from "@/lib/auth/redirect";
import { useNotifications, useMarkNotificationsRead } from "@/lib/api/queries/seeker";
import Image from "next/image";
import Link from "next/link";
import { Bell, Bookmark, ChevronDown, Menu, Plus } from "lucide-react";
import { formatBadgeCount } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { companyInitials, getInitials } from "@/components/ui/CompanyLogo";
import { MainNav } from "@/components/layout/MainNav";
import { MenuSheet } from "@/components/layout/MenuSheet";
import { postJobHref } from "@/config/nav";
import { siteConfig } from "@/config/site";
import { cx } from "@/lib/cx";
import styles from "./SiteHeader.module.css";

/** guest: зочин (Pub-*). seeker: ажил горилогч (Seeker-*). employer: ажил олгогч (Emp-*). */
export type HeaderVariant = "guest" | "seeker" | "employer" | "admin";

export interface HeaderAccount {
  /** Горилогчийн «[ОВОГ НЭР]», байгууллагын «[БАЙГУУЛЛАГЫН НЭР]». */
  name: string;
  /** Уншаагүй мэдэгдэл. 0 бол тэмдэггүй. */
  unread?: number;
}

export interface SiteHeaderProps {
  variant?: HeaderVariant;
  /** seeker, employer үед заавал. */
  account?: HeaderAccount;
}

export const ROLE_LABEL: Record<Exclude<HeaderVariant, "guest">, string> = {
  admin: "Зуучлалын ажилтан",
  seeker: "Ажил горилогч",
  employer: "Ажил олгогч",
};

/** Лого, нэр (админы толгой, засварын хуудсанд мөн). */
export function Logo({ tagline = true }: { tagline?: boolean }) {
  return (
    <Link className={styles.logo} href="/">
      <Image className={styles.logoImg} src="/brand/logo-huselhr.png" alt="" width={40} height={40} priority />
      <span className={styles.wm}>
        <span className="wordmark" role="img" aria-label="ХҮСЭЛ HR">
          ХҮСЭЛ{" "}
          <svg aria-hidden="true" width="28" height="22" viewBox="0 0 28 22">
            <text y="17" fill="currentColor">
              HR
            </text>
          </svg>
        </span>
        {tagline && <span className={styles.tag}>Борлуулалт, түгээлтийн хөдөлмөр зуучлал</span>}
      </span>
    </Link>
  );
}

function MenuButton() {
  return (
    <span className={cx(styles.menuBtn, siteConfig.mobileMenuInTabBar && styles.menuBtnTabBar)}>
      <MenuSheet trigger={<IconButton icon={Menu} label="Цэс" />} />
    </span>
  );
}

function Notifications() {
  const query = useNotifications();
  const mark = useMarkNotificationsRead();
  if (query.isPending) return <Dropdown.Item disabled>Уншиж байна…</Dropdown.Item>;
  if (query.isError) return <Dropdown.Item onSelect={() => void query.refetch()}>Дахин оролдох</Dropdown.Item>;
  if (!query.data.items.length) return <Dropdown.Item disabled>Мэдэгдэл алга</Dropdown.Item>;
  return (
    <>
      {query.data.items.map((item) => {
        const href = safeNext(item.link);
        const read = () => {
          if (!item.read) mark.mutate({ ids: [item.id] });
        };
        return href ? (
          <Dropdown.LinkItem key={item.id} href={href} onSelect={read}>
            {item.text}
          </Dropdown.LinkItem>
        ) : (
          <Dropdown.Item key={item.id} onSelect={read}>
            {item.text}
          </Dropdown.Item>
        );
      })}
      {query.data.unreadCount > 0 && (
        <Dropdown.Item onSelect={() => mark.mutate({ all: true })}>Бүгдийг уншсан болгох</Dropdown.Item>
      )}
    </>
  );
}
/** Мэдэгдэл ба хэрэглэгчийн цэс (админы толгойд мөн). */
export function AccountActions({ variant, account }: { variant: Exclude<HeaderVariant, "guest">; account: HeaderAccount }) {
  const auth = useAuth();
  const unread = account.unread ?? 0;
  const initials = variant === "employer" ? companyInitials(account.name) : getInitials(account.name);
  return (
    <>
      <Dropdown.Root>
        <Dropdown.Trigger asChild>
          <IconButton
            icon={Bell}
            label={unread ? `Мэдэгдэл, ${formatBadgeCount(unread)} уншаагүй` : "Мэдэгдэл"}
            badge={unread ? { count: unread, tone: "unread" } : undefined}
          />
        </Dropdown.Trigger>
        <Dropdown.Content label="Мэдэгдэл">
          <Notifications />
        </Dropdown.Content>
      </Dropdown.Root>
      <Dropdown.Root>
        <Dropdown.Trigger asChild>
          <button type="button" className={styles.user}>
            {/* aria-label биш: харагдаж буй нэр, үүрэг товчны нэрэнд орно (WCAG 2.5.3). */}
            <span className="hr-sr">Хэрэглэгчийн цэс: </span>
            <span className={cx(styles.ava, variant === "employer" && styles.avaSq)} aria-hidden="true">
              {initials}
            </span>
            <span className={styles.uname}>
              <b>{account.name}</b>
              <span>{ROLE_LABEL[variant]}</span>
            </span>
            <Icon icon={ChevronDown} />
          </button>
        </Dropdown.Trigger>
        <Dropdown.Content label="Хэрэглэгчийн цэс">
          <Dropdown.LinkItem href={dashboards[variant]}>Самбар</Dropdown.LinkItem>
          {variant === "seeker" && <Dropdown.LinkItem href="/me/anket">Миний анкет</Dropdown.LinkItem>}
          {variant === "employer" && <Dropdown.LinkItem href="/employer/org">Байгууллага</Dropdown.LinkItem>}
          <Dropdown.Separator />
          <Dropdown.Item onSelect={() => auth?.logout()}>Гарах</Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Root>
    </>
  );
}

/**
 * Сайтын толгой. Хэрэглэгчийн мэдээллийг session-аас авна.
 * «Цэс» товч 768–1099-д харагдана. D-001 (`mobileMenuInTabBar`) үед утсанд нуугдаж, доод цэсний «Цэс» орлоно.
 */
export function SiteHeader({ variant = "guest", account }: SiteHeaderProps) {
  const user = useAuth()?.user;
  if (user) {
    variant = user.role;
    account = { name: user.org?.name ?? user.name ?? ROLE_LABEL[user.role], unread: user.counts.notificationsUnread };
  }
  const auth = variant !== "guest" && account;
  return (
    <header className={cx(styles.hdr, auth && styles.auth)}>
      <div className={styles.wrap}>
        <Logo />
        <MainNav />
        <div className={styles.act}>
          {!auth && (
            <>
              <LoginLink variant="sec" />
              <span className={styles.hideSm}>
                <ButtonLink href={postJobHref} variant="pri" icon={Plus}>
                  Зар оруулах
                </ButtonLink>
              </span>
            </>
          )}
          {auth && variant === "seeker" && (
            <Link className={cx("hr-iconbtn", styles.hideSmFlex)} href="/me/saved" aria-label="Хадгалсан зар">
              <Icon icon={Bookmark} size={20} />
            </Link>
          )}
          {auth && variant === "employer" && (
            <span className={styles.hideSm}>
              <ButtonLink href={postJobHref} variant="pri" icon={Plus}>
                Зар оруулах
              </ButtonLink>
            </span>
          )}
          {variant !== "guest" && account && <AccountActions variant={variant} account={account} />}
          <MenuButton />
        </div>
      </div>
    </header>
  );
}
