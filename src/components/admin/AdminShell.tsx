"use client";
import { Monitor, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/components/auth/context";
import { AccountActions, Logo, ROLE_LABEL } from "@/components/layout/SiteHeader";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { useAdminSummary } from "@/lib/api/queries/admin";
import { cx } from "@/lib/cx";
import { AdminSearch } from "./AdminSearch";
import { adminNav } from "./nav";
import header from "@/components/layout/SiteHeader/SiteHeader.module.css";
import s from "@/components/dashboard/Panel.module.css";
import a from "./admin.module.css";

/** Зуучлалын ажилтны хүрээ (Admin-*-D): толгой, хажуугийн цэс. 1024px-ээс нарийн дэлгэцэд зөвхөн мэдэгдэл. */
export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const user = useAuth()?.user;
  const admin = user?.role === "admin" ? user : null;
  const summary = useAdminSummary(!!admin).data?.summary;
  return (
    <div className={a.app}>
      <header className={cx(header.hdr, header.auth, a.header)}>
        <div className={cx(header.wrap, a.wide)}>
          <Logo />
          <span className={a.role}>
            <Tag tone="warn" icon={ShieldCheck}>
              Зуучлалын ажилтан · Админ
            </Tag>
          </span>
          <div className={header.act}>
            <AdminSearch />
            {admin && <AccountActions variant="admin" account={{ name: admin.name ?? ROLE_LABEL.admin, unread: admin.counts.notificationsUnread }} />}
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={a.main}>
        <section className={"hr-card " + a.narrow}>
          <EmptyState headingLevel={1} icon={Monitor} title="Админ самбарыг компьютерээс ашиглана уу" text="Дэлгэцийн өргөн 1024px-ээс багагүй байх шаардлагатай." />
        </section>
        <div className={a.layout}>
          <aside className={"hr-card " + a.sidebar}>
            <nav className="hr-tabs hr-tabs--vertical" aria-label="Админ цэс">
              {adminNav(summary).map(({ href, label, icon, count }) => {
                const text = (
                  <span className={a.navLabel}>
                    <Icon icon={icon} />
                    {label}
                  </span>
                );
                return href ? (
                  <Link key={label} className="hr-tab" href={href} aria-current={href === path ? "page" : undefined}>
                    {text}
                    {!!count && <Badge count={count} />}
                  </Link>
                ) : (
                  <span key={label} className={"hr-tab " + a.soon}>
                    {text}
                    <span className="caption">Удахгүй</span>
                  </span>
                );
              })}
            </nav>
          </aside>
          <div className={s.content}>{children}</div>
        </div>
      </main>
    </div>
  );
}
