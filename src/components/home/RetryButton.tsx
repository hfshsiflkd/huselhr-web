"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** State-Home-Error «Дахин оролдох»: server жагсаалтыг дахин авна (алдааг кэшлэдэггүй). */
export function RetryButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="sec"
      icon={RefreshCw}
      loading={pending}
      loadingText="Ачаалж байна…"
      onClick={() => startTransition(() => router.refresh())}
    >
      Дахин оролдох
    </Button>
  );
}
