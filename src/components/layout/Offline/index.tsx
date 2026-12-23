"use client";

import { WifiOff } from "lucide-react";
import { useOffline } from "next/offline";
import { useState, type ReactNode } from "react";
import { SystemPage } from "@/components/layout/SystemPage";
import { ErrorState } from "@/components/ui/ErrorState";
import { Banner } from "@/components/ui/Notice";
import { useToast } from "@/components/ui/Toast";
import { isConnected } from "@/lib/api/connection";
import styles from "./Offline.module.css";

/** Хуудасны дээд мөр (ErrorState README). Live region үргэлж байрандаа: зөвхөн агуулга нь солигдоно. */
export function OfflineBanner() {
  const offline = useOffline();
  return (
    <div role="status" className={styles.banner}>
      {offline && <Banner icon={WifiOff}>Интернэт холболт тасарлаа. Холбогдмогц автоматаар үргэлжилнэ.</Banner>}
    </div>
  );
}

/** Sys-Offline-ийн агуулга. Холболт сэргэвэл Next.js, TanStack Query тасарсан хүсэлтээ өөрсдөө үргэлжлүүлнэ. */
export function OfflineState({ headingLevel = 1 }: { headingLevel?: 1 | 2 }) {
  const toast = useToast();
  const [checking, setChecking] = useState(false);
  async function retry() {
    if (checking) return;
    setChecking(true);
    const connected = await isConnected();
    setChecking(false);
    if (connected) window.dispatchEvent(new Event("online"));
    else toast.show({ text: "Интернэт холболт алга хэвээр байна.", tone: "error" });
  }
  return (
    <ErrorState
      level="page"
      headingLevel={headingLevel}
      alert
      icon={WifiOff}
      title="Интернэт холболт алга"
      text="Холболтоо шалгаад дахин оролдоно уу. Бөглөж байсан мэдээлэл хадгалагдсан."
      onRetry={retry}
    />
  );
}

/** Хуудасны нэг хэсэг ачаалагдаагүй үед. */
export function OfflineCard({ headingLevel }: { headingLevel?: 1 | 2 }) {
  return (
    <section className="hr-card">
      <OfflineState headingLevel={headingLevel} />
    </section>
  );
}

/**
 * Ачаалах төлөвийн (Suspense fallback) орлуулагч: сүлжээгүй бол дуусахгүй skeleton биш Sys-Offline.
 * `section`: гарчиг, хүрээ нь харагдаж буй хуудасны хэсэг.
 */
export function OfflineFallback({ section, children }: { section?: boolean; children: ReactNode }) {
  if (!useOffline()) return children;
  if (section) return <OfflineCard headingLevel={2} />;
  return (
    <SystemPage>
      <OfflineState />
    </SystemPage>
  );
}
