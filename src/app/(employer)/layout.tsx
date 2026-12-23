import { Suspense, type ReactNode } from "react";
import { ServerSession } from "@/components/auth/ServerSession";
import { OfflineFallback } from "@/components/layout/Offline";
import { PublicShell } from "@/components/layout/PublicShell";
import { SkeletonItem } from "@/components/ui/Skeleton";
export const metadata = { title: "Ажил олгогчийн самбар", robots: { index: false, follow: false } };

/** Замын эрхийг proxy, хэрэглэгчийн цэсийг AuthProvider хариуцна. */
export default function EmployerLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShell role="employer">
      <Suspense
        fallback={
          <OfflineFallback>
            <SkeletonItem />
          </OfflineFallback>
        }
      >
        <ServerSession>{children}</ServerSession>
      </Suspense>
    </PublicShell>
  );
}
