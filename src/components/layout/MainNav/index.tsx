"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/config/nav";
import { isCurrentPath } from "@/components/layout/isCurrentPath";
import styles from "./MainNav.module.css";

/** Дэд хуудсууд үндсэн цэсний аль хэсэгт багтахыг (Pub-Job, Pub-Company, Seeker-*, Emp-* artboard) заана. */
const SECTIONS: Record<string, string> = { "/jobs": "/", "/companies": "/", "/me": "/", "/employer": "/employers" };

/** Толгойн «Үндсэн цэс»: идэвхтэй хуудсанд `aria-current="page"`, дэд хуудасных нь хэсэгт `aria-current="true"`. */
export function MainNav() {
  const pathname = usePathname();
  const section = SECTIONS["/" + pathname.split("/")[1]];
  return (
    <nav className={styles.nav} aria-label="Үндсэн цэс">
      {mainNav.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          className={styles.link}
          aria-current={isCurrentPath(pathname, href) ? "page" : href === section ? "true" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
