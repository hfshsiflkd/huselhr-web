import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ServerSession } from "@/components/auth/ServerSession";
import { OfflineFallback } from "@/components/layout/Offline";
import { SkeletonItem } from "@/components/ui/Skeleton";

export const metadata = { title: "Админ самбар", robots: { index: false, follow: false } };

/** Зуучлалын ажилтны хүрээ. Эрхийг proxy шалгана: админ биш бол 404. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<SkeletonItem />}>
      <ServerSession>
        <AdminShell>
          <Suspense
            fallback={
              <OfflineFallback>
                <SkeletonItem />
              </OfflineFallback>
            }
          >
            {children}
          </Suspense>
        </AdminShell>
      </ServerSession>
    </Suspense>
  );
}
