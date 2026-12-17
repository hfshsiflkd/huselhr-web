"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/config/nav";
import { isCurrentPath } from "@/components/layout/isCurrentPath";
import styles from "./MainNav.module.css";

/** Толгойн «Үндсэн цэс»: идэвхтэй хуудсанд `aria-current="page"`. */
export function MainNav() {
  const pathname = usePathname();
  return (
    <nav className={styles.nav} aria-label="Үндсэн цэс">
      {mainNav.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          className={styles.link}
          aria-current={isCurrentPath(pathname, href) ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
