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
import { loginHref, postJobHref } from "@/config/nav";
import { siteConfig } from "@/config/site";
import { cx } from "@/lib/cx";
import styles from "./SiteHeader.module.css";

/** guest: зочин (Pub-*). seeker: ажил горилогч (Seeker-*). employer: ажил олгогч (Emp-*). */
export type HeaderVariant = "guest" | "seeker" | "employer";

export interface HeaderAccount {
  /** Горилогчийн «[ОВОГ НЭР]», байгууллагын «[БАЙГУУЛЛАГЫН НЭР]». */
  name: string;
  /** Уншаагүй мэдэгдэл. 0 бол тэмдэггүй. */
  unread?: number;
}

export interface SiteHeaderProps {
  variant?: HeaderVariant;
  /** seeker, employer үед заавал (нэвтрэлт 4-р үе шатанд холбогдоно). */
  account?: HeaderAccount;
}

const ROLE_LABEL: Record<Exclude<HeaderVariant, "guest">, string> = {
  seeker: "Ажил горилогч",
  employer: "Ажил олгогч",
};

function Logo() {
  return (
    <Link className={styles.logo} href="/">
      <Image className={styles.logoImg} src="/brand/logo-huselhr.png" alt="" width={40} height={40} priority />
      <span className={styles.wm}>
        <span className="wordmark">
          ХҮСЭЛ <span>HR</span>
        </span>
        <span className={styles.tag}>Борлуулалт, түгээлтийн хөдөлмөр зуучлал</span>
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

/**
 * Нэвтэрсэн хэрэглэгчийн хэсэг (Seeker-Overview, Emp-Home): мэдэгдэл, хэрэглэгчийн товч.
 * TODO(5, 6-р үе шат): мэдэгдлийн жагсаалт ба хэрэглэгчийн цэсийг (Menu) холбоно. Одоо нэвтрэлтгүй тул
 * энэ хувилбар ямар ч route-д гарахгүй.
 */
function AccountActions({ variant, account }: { variant: Exclude<HeaderVariant, "guest">; account: HeaderAccount }) {
  const unread = account.unread ?? 0;
  const initials = variant === "employer" ? companyInitials(account.name) : getInitials(account.name);
  return (
    <>
      <span className={styles.rel}>
        <IconButton
          icon={Bell}
          label={unread ? `Мэдэгдэл, ${formatBadgeCount(unread)} уншаагүй` : "Мэдэгдэл"}
          badge={unread ? { count: unread, tone: "unread" } : undefined}
        />
      </span>
      <button type="button" className={styles.user} aria-label="Хэрэглэгчийн цэс">
        <span className={cx(styles.ava, variant === "employer" && styles.avaSq)} aria-hidden="true">
          {initials}
        </span>
        <span className={styles.uname}>
          <b>{account.name}</b>
          <span>{ROLE_LABEL[variant]}</span>
        </span>
        <Icon icon={ChevronDown} />
      </button>
    </>
  );
}

/**
 * Сайтын толгой. Server Component, идэвхтэй цэс ба Sheet нь client арал.
 * «Цэс» товч 768–1099-д харагдана. D-001 (`mobileMenuInTabBar`) үед утсанд нуугдаж, доод цэсний «Цэс» орлоно.
 */
export function SiteHeader({ variant = "guest", account }: SiteHeaderProps) {
  const auth = variant !== "guest" && account;
  return (
    <header className={cx(styles.hdr, auth && styles.auth)}>
      <div className={styles.wrap}>
        <Logo />
        <MainNav />
        <div className={styles.act}>
          {!auth && (
            <>
              <ButtonLink href={loginHref} variant="sec">
                Нэвтрэх
              </ButtonLink>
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
          {auth && <AccountActions variant={variant} account={account} />}
          <MenuButton />
        </div>
      </div>
    </header>
  );
}

