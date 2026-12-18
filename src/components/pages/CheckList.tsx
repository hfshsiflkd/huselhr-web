import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/cx";
import styles from "./pages.module.css";

/** Ногоон зөвын тэмдэгтэй нөхцлийн жагсаалт (`.s-list`, «Гэрээний гол нөхцөл»). */
export function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item}>
          <span className={styles.checkIcon}>
            <Icon icon={Check} />
          </span>
          <span className={cx("body", styles.ink2)}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** «Гэрээг бүтнээр унших →» (`/contracts#…`). */
export function ContractLink({ href, className }: { href: string; className?: string }) {
  return (
    <Link href={href} className={cx("hr-link", styles.moreLink, className)}>
      Гэрээг бүтнээр унших
      <Icon icon={ArrowRight} />
    </Link>
  );
}
