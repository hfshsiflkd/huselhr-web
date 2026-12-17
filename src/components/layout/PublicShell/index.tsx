import type { ReactNode } from "react";
import { MenuSheet } from "@/components/layout/MenuSheet";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TabBar } from "@/components/layout/TabBar";
import { TabBarMenuButton } from "@/components/layout/TabBar/TabBarMenuButton";
import type { TabBarRole } from "@/config/nav";
import { siteConfig } from "@/config/site";
import styles from "./PublicShell.module.css";

export interface PublicShellProps {
  children: ReactNode;
  /** Доод цэсний төрөл. Нэвтрэлт 4-р үе шатанд холбогдоно, түр зуур зочин. */
  role?: TabBarRole;
}

/** Нийтийн хуудасны хүрээ: толгой, үндсэн хэсэг, хөл, утасны доод цэс (D-001). */
export function PublicShell({ children, role = "guest" }: PublicShellProps) {
  return (
    <div className={styles.app}>
      <SiteHeader />
      <main id="main" className={styles.main}>
        {children}
      </main>
      <SiteFooter />
      <TabBar
        role={role}
        menu={siteConfig.mobileMenuInTabBar ? <MenuSheet trigger={<TabBarMenuButton />} /> : undefined}
      />
    </div>
  );
}
