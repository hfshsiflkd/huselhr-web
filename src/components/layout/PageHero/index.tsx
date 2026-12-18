import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./PageHero.module.css";

export interface PageHeroProps {
  /** Дээд жижиг шошго (`overline`): «Ажил олгогчдод». */
  overline?: string;
  title: ReactNode;
  /** Нэг догол мөр (max 720px). */
  lead?: ReactNode;
  /** brand: хар хөх (`.s-hero`), warm: цайвар (`.s-hero--warm`). */
  tone?: "brand" | "warm";
  /** Гарчгийн доорх үйлдэл (товчнууд). */
  children?: ReactNode;
}

/** Нийтийн хуудасны толгой (Pub-Employers, Pub-Services, Pub-About …): `.s-hero`. */
export function PageHero({ overline, title, lead, tone = "brand", children }: PageHeroProps) {
  return (
    <section className={cx(styles.hero, tone === "warm" ? styles.warm : "hr-on-dark")}>
      <div className={styles.wrap}>
        {overline && <span className={cx("overline", styles.overline)}>{overline}</span>}
        <h1 className={cx("page-title", styles.title)}>{title}</h1>
        {lead != null && <p className={cx("body-lg", styles.lead)}>{lead}</p>}
        {children != null && <div className={styles.actions}>{children}</div>}
      </div>
    </section>
  );
}
