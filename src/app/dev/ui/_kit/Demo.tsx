import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./demo.module.css";

/**
 * /dev/ui-ийн демо хэрэгсэл. Компонент бүрийн демо нь design-system/components/<Name>/preview.html-ийн
 * хэсгүүдийг дагана: DemoSection → DemoBlock (preview-ийн h4) → DemoRow → DemoState (preview-ийн «cap»).
 */

export function DemoSection({ id, title, source, children }: { id: string; title: string; source?: string; children: ReactNode }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className={styles.sectionHead}>
        <h2 id={`${id}-title`} className={cx("section-title", styles.heading)}>
          {title}
        </h2>
        {source && <span className={cx("caption", styles.muted)}>design-system/components/{source}</span>}
      </div>
      {children}
    </section>
  );
}

export function DemoBlock({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className={styles.block}>
      {title && <h3 className={cx("subhead", styles.heading)}>{title}</h3>}
      {children}
    </div>
  );
}

export function DemoRow({ children, alignStart }: { children: ReactNode; alignStart?: boolean }) {
  return <div className={cx(styles.row, alignStart && styles.rowStart)}>{children}</div>;
}

export function DemoGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}

/** Нэг төлөв: дээр нь тайлбар («Энгийн», «Идэвхгүй» …). `stretch` бол мөрийн өргөнийг дүүргэнэ (талбар, карт). */
export function DemoState({ caption, children, stretch }: { caption: string; children: ReactNode; stretch?: boolean }) {
  return (
    <div className={cx(styles.state, stretch && styles.stretch)}>
      <span className={cx("caption", styles.muted)}>{caption}</span>
      {children}
    </div>
  );
}

/** Хар хөх дэвсгэр (`hr-on-dark`: шар фокус). */
export function DemoDark({ children }: { children: ReactNode }) {
  return <div className={cx("hr-on-dark", styles.dark, styles.row)}>{children}</div>;
}

/** Хуудасны дэвсгэр (`bg`) дээр харуулах (карт, жагсаалт). */
export function DemoCanvas({ children }: { children: ReactNode }) {
  return <div className={styles.canvas}>{children}</div>;
}
