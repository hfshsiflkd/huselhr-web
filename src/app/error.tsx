"use client";

import { useOffline } from "next/offline";
import { useEffect, useRef } from "react";
import { OfflineState } from "@/components/layout/Offline";
import { PublicShell } from "@/components/layout/PublicShell";
import { SystemPage } from "@/components/layout/SystemPage";
import { SystemError } from "@/components/layout/SystemPage/SystemError";

/**
 * Sys-500 (`Sys-500-D`, `Sys-500-M`). Хуудсанд гарсан алдааг барина (root layout-ийнхыг global-error).
 * Сүлжээгүй үед (жишээ нь код татагдаагүй) Sys-Offline, холбогдмогц дахин оролдоно.
 * Техникийн мессеж харуулахгүй. Error boundary тул metadata биш React `<title>`.
 */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const offline = useOffline();
  const wasOffline = useRef(offline);
  useEffect(() => {
    if (wasOffline.current && !offline) retry();
    wasOffline.current = offline;
  }, [offline, retry]);
  return (
    <PublicShell>
      <title>{offline ? "Интернэт холболт алга · ХҮСЭЛ HR" : "Систем түр саатлаа · ХҮСЭЛ HR"}</title>
      <SystemPage code={offline ? undefined : 500}>{offline ? <OfflineState /> : <SystemError retry={retry} />}</SystemPage>
    </PublicShell>
  );
}
