import { Suspense, type ReactNode } from "react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SkeletonItem } from "@/components/ui/Skeleton";
export const metadata = { title: "Миний самбар", robots: { index: false, follow: false } };
export default function SeekerLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShell role="seeker">
      <Suspense fallback={<SkeletonItem />}>{children}</Suspense>
    </PublicShell>
  );
}
