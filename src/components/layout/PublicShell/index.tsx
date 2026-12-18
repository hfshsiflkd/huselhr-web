import type { ReactNode } from "react";
import { BottomStack } from "@/components/layout/BottomStack";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { MenuSheet } from "@/components/layout/MenuSheet";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader, type HeaderAccount } from "@/components/layout/SiteHeader";
import { TabBar } from "@/components/layout/TabBar";
import { TabBarMenuButton } from "@/components/layout/TabBar/TabBarMenuButton";
import type { TabBarRole } from "@/config/nav";
import { siteConfig } from "@/config/site";
import styles from "./PublicShell.module.css";

export interface PublicShellProps {
  children: ReactNode;
  /** Толгой ба доод цэсний төрөл. Нэвтрэлт 4-р үе шатанд холбогдоно, түр зуур зочин. */
  role?: TabBarRole;
  /** seeker, employer толгойн хэрэглэгч. */
  account?: HeaderAccount;
}

/**
 * Хуудасны хүрээ: толгой, үндсэн хэсэг, хөл, утасны доод стек (күүки → наалттай мөр → доод цэс, D-001).
 * Toast-ийн бүс root layout-д (`ToastRegion stacked`).
 */
export function PublicShell({ children, role = "guest", account }: PublicShellProps) {
  return (
    <div className={styles.app}>
      <SiteHeader variant={role} account={account} />
      <main id="main" className={styles.main}>
        {children}
      </main>
      <SiteFooter />
      <BottomStack
        banner={<CookieBanner />}
        bar={
          <TabBar
            role={role}
            menu={siteConfig.mobileMenuInTabBar ? <MenuSheet trigger={<TabBarMenuButton />} /> : undefined}
          />
        }
      />
    </div>
  );
}
