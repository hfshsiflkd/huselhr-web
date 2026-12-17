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

/** Картын тор. `wide`: багана бүр ≥420px (FileUpload, карт: 1440-д 2 багана). */
export function DemoGrid({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return <div className={cx(styles.grid, wide && styles.gridWide)}>{children}</div>;
}

/** Маягтын өргөн (≤520px): тохиргооны мөр, цонхны агуулга. */
export function DemoNarrow({ children }: { children: ReactNode }) {
  return <div className={styles.narrow}>{children}</div>;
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

/** Утасны LoadMore-ийг бүх өргөнд харуулна (preview inline display:flex; width:320px). Зөвхөн демо. */
export function DemoForceLoadMore({ children }: { children: ReactNode }) {
  return <div className={styles.forceLoadMore}>{children}</div>;
}

/** Картын доторх гарчиг (preview inline: padding 16/16/8, 700). Жишээ: «Онцлох ажил олгогч» хажуу багана. */
export function DemoCardTitle({ children }: { children: ReactNode }) {
  return <div className={styles.cardTitle}>{children}</div>;
}

/** Хуудасны дэвсгэр (`bg`) дээр харуулах (карт, жагсаалт). */
export function DemoCanvas({ children }: { children: ReactNode }) {
  return <div className={styles.canvas}>{children}</div>;
}
