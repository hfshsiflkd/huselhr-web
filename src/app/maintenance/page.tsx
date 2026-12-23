import { Wrench } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Logo } from "@/components/layout/SiteHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { contactInfo } from "@/config/legal";
import { cx } from "@/lib/cx";
import { getEnv, type MaintenanceWindow } from "@/lib/env";
import { formatDate, formatDateTime, formatTime } from "@/lib/format/date";
import styles from "./maintenance.module.css";

export const metadata: Metadata = { title: "Засвар үйлчилгээ", robots: { index: false, follow: false } };

/** «2026.12.20 · 02:00–04:00 цагт » */
function windowText({ start, end }: MaintenanceWindow): string {
  return formatDate(start) === formatDate(end)
    ? `${formatDateTime(start)}–${formatTime(end)} цагт `
    : `${formatDateTime(start)} – ${formatDateTime(end)} цагт `;
}

function Message({ window }: { window?: MaintenanceWindow | null }) {
  return (
    <EmptyState
      icon={Wrench}
      headingLevel={1}
      title="Засвар үйлчилгээ хийгдэж байна"
      text={`Сайт ${window ? windowText(window) : ""}түр ажиллахгүй. Тав тухгүй байдал үүсгэсэнд уучлаарай.`}
    />
  );
}

/** Цагийг build биш, сервер ажиллаж байх үеийн тохиргооноос уншина. */
async function CurrentMessage() {
  await connection();
  return <Message window={getEnv().MAINTENANCE_WINDOW} />;
}

/**
 * Sys-Maintenance (1440, 390). `MAINTENANCE_MODE` асаалттай үед proxy.ts бүх хуудасны оронд HTTP 503-тай харуулна,
 * унтраалттай үед энэ хаяг 404.
 */
export default function MaintenancePage() {
  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <Logo tagline={false} />
      <section className={cx("hr-card", styles.card)}>
        <Suspense fallback={<Message />}>
          <CurrentMessage />
        </Suspense>
      </section>
      <p className={cx("caption", styles.contact)}>
        Яаралтай бол {contactInfo.phone} · {contactInfo.email}
      </p>
    </main>
  );
}
