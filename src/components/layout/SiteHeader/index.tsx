import Image from "next/image";
import Link from "next/link";
import { Menu, Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { MainNav } from "@/components/layout/MainNav";
import { MenuSheet } from "@/components/layout/MenuSheet";
import { loginHref, postJobHref } from "@/config/nav";
import { siteConfig } from "@/config/site";
import { cx } from "@/lib/cx";
import styles from "./SiteHeader.module.css";

/**
 * Сайтын толгой (зочин). Server Component, идэвхтэй цэс ба Sheet нь client арал.
 * «Цэс» товч 768–1099-д харагдана. D-001 (`mobileMenuInTabBar`) үед утсанд нуугдаж, доод цэсний «Цэс» орлоно.
 * Нэвтэрсэн хэрэглэгчийн толгой (s-user цэс) 5, 6-р үе шатанд.
 */
export function SiteHeader() {
  return (
    <header className={styles.hdr}>
      <div className={styles.wrap}>
        <Link className={styles.logo} href="/">
          <Image className={styles.logoImg} src="/brand/logo-huselhr.png" alt="" width={40} height={40} priority />
          <span className={styles.wm}>
            <span className="wordmark">
              ХҮСЭЛ <span>HR</span>
            </span>
            <span className={styles.tag}>Борлуулалт, түгээлтийн хөдөлмөр зуучлал</span>
          </span>
        </Link>
        <MainNav />
        <div className={styles.act}>
          <ButtonLink href={loginHref} variant="sec">
            Нэвтрэх
          </ButtonLink>
          <span className={styles.hideSm}>
            <ButtonLink href={postJobHref} variant="pri" icon={Plus}>
              Зар оруулах
            </ButtonLink>
          </span>
          <span className={cx(styles.menuBtn, siteConfig.mobileMenuInTabBar && styles.menuBtnTabBar)}>
            <MenuSheet trigger={<IconButton icon={Menu} label="Цэс" />} />
          </span>
        </div>
      </div>
    </header>
  );
}
