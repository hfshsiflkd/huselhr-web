import Link from "next/link";
import { Fragment } from "react";
import { ChevronRight } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import styles from "./Breadcrumbs.module.css";

export interface Crumb {
  label: string;
  /** Сүүлчийнх (одоогийн хуудас) href-гүй: `aria-current="page"`. */
  href?: string;
}

/** Талх үйрмэг (`.s-crumbs`, Pub-Job, Pub-Company): «Ажлын зар › Худалдааны төлөөлөгч › …». */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className={styles.crumbs} aria-label="Талх үйрмэг">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <Fragment key={`${item.label}-${index}`}>
            {last || !item.href ? (
              <span aria-current={last ? "page" : undefined}>{item.label}</span>
            ) : (
              <Link href={item.href}>{item.label}</Link>
            )}
            {!last && <Icon icon={ChevronRight} size={14} />}
          </Fragment>
        );
      })}
    </nav>
  );
}
