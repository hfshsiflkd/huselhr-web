import { Suspense, type ReactNode } from "react";
import { ServerSession } from "@/components/auth/ServerSession";
import { OfflineFallback } from "@/components/layout/Offline";
import { SkeletonItem } from "@/components/ui/Skeleton";

/** Тоймоос бусад хэсэг: дарахад хүрээ нь шууд, агуулга нь skeleton-оор эхэлнэ. Тойм хуудас нэг дор зурагдана (D-018). */
export default function SectionsLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <OfflineFallback>
          <SkeletonItem />
        </OfflineFallback>
      }
    >
      <ServerSession>{children}</ServerSession>
    </Suspense>
  );
}
