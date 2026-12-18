"use client";

import { LoginLink, useAuth } from "@/components/auth/context";
import { dashboards } from "@/lib/auth/redirect";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { sections } from "@/components/seeker/nav";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { isCurrentPath } from "@/components/layout/isCurrentPath";
import { menuSheetLinks, postJobHref, registerHref } from "@/config/nav";
import styles from "./MenuSheet.module.css";

export interface MenuSheetProps {
  /** Нээх товч: толгойн IconButton «Цэс» (768–1099) эсвэл доод цэсний «Цэс» (D-001, ≤767). */
  trigger: ReactNode;
}

/** Цэсний Sheet (Dlg-Menu-M · Зочин). Холбоос дарахад хаагдана. */
export function MenuSheet({ trigger }: MenuSheetProps) {
  const auth = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const seeker = auth?.user?.role === "seeker" ? auth.user : null;
  const hrefs = menuSheetLinks.map((link) => link.href);

  return (
    <Sheet.Root open={open} onOpenChange={setOpen}>
      <Sheet.Trigger asChild>{trigger}</Sheet.Trigger>
      <Sheet.Content title="Цэс">
        <Sheet.Body>
          {seeker && (
            <nav className={`hr-menu ${styles.nav}`} aria-label="Миний самбар">
              {sections(seeker.counts).map(({ href, label, badge }) => (
                <Link
                  key={href}
                  href={href}
                  className="hr-menu__item"
                  onClick={close}
                  aria-current={pathname === href ? "page" : undefined}
                >
                  {label}
                  {badge && <Badge {...badge} />}
                </Link>
              ))}
            </nav>
          )}
          <nav className={`hr-menu ${styles.nav}`} aria-label="Цэс">
            {menuSheetLinks.map(({ label, href, icon }) => (
              <Link
                key={href}
                href={href}
                className="hr-menu__item"
                aria-current={isCurrentPath(pathname, href, hrefs) ? "page" : undefined}
                onClick={close}
              >
                <Icon icon={icon} size={20} />
                {label}
              </Link>
            ))}
          </nav>
          <div className={styles.actions}>
            {seeker ? (
              <Button
                variant="sec"
                block
                onClick={() => {
                  close();
                  auth?.logout();
                }}
              >
                Гарах
              </Button>
            ) : auth?.user ? (
              <ButtonLink href={dashboards[auth.user.role]} variant="sec" block onClick={close}>
                Самбар
              </ButtonLink>
            ) : (
              <>
                <LoginLink variant="sec" block onClick={close} />
                <ButtonLink href={registerHref} variant="pri" block onClick={close}>
                  Бүртгүүлэх
                </ButtonLink>
              </>
            )}
          </div>
          {!seeker && (
            <p className={`caption ${styles.note}`}>
              Ажил олгогч уу?{" "}
              <Link href={postJobHref} onClick={close}>
                Зар оруулах
              </Link>
            </p>
          )}
        </Sheet.Body>
      </Sheet.Content>
    </Sheet.Root>
  );
}
