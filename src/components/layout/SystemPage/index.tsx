import type { ReactNode } from "react";
import styles from "./SystemPage.module.css";

export interface SystemPageProps {
  /** Картын доор харагдах алдааны код («Алдааны код: 404»). */
  code?: 404 | 500;
  /** `EmptyState` эсвэл `ErrorState`. */
  children: ReactNode;
}

/** Системийн хуудасны төв карт (Sys-404, Sys-500): `hr-card` доторх төлөв ба алдааны код. */
export function SystemPage({ code, children }: SystemPageProps) {
  return (
    <div className={styles.page}>
      <section className={`hr-card ${styles.card}`}>
        {children}
        {code && <p className={`caption ${styles.code}`}>Алдааны код: {code}</p>}
      </section>
    </div>
  );
}
