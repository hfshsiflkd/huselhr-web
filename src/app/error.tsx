"use client";

import { PublicShell } from "@/components/layout/PublicShell";
import { SystemPage } from "@/components/layout/SystemPage";
import { SystemError } from "@/components/layout/SystemPage/SystemError";

/**
 * Sys-500 (`Sys-500-D`, `Sys-500-M`). Хуудсанд гарсан алдааг барина (root layout-ийнхыг global-error).
 * Техникийн мессеж харуулахгүй. Error boundary тул metadata биш React `<title>`.
 */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PublicShell>
      <title>Систем түр саатлаа · ХҮСЭЛ HR</title>
      <SystemPage code={500}>
        <SystemError retry={retry} />
      </SystemPage>
    </PublicShell>
  );
}
