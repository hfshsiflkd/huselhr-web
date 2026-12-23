import type { ReactNode } from "react";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata = { title: "Миний самбар", robots: { index: false, follow: false } };

export default function SeekerLayout({ children }: { children: ReactNode }) {
  return <PublicShell role="seeker">{children}</PublicShell>;
}
