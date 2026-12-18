import type { ReactNode } from "react";
import { PublicShell } from "@/components/layout/PublicShell";

/**
 * Ажил горилогчийн хүрээ (/me/*). Хуудсууд ба нэвтрэлтийн шалгалт 5-р үе шатанд.
 * TODO(4, 5): session-аас `account`-ыг уншиж, нэвтрээгүй бол /login?next=… руу.
 */
export default function SeekerLayout({ children }: { children: ReactNode }) {
  return <PublicShell role="seeker">{children}</PublicShell>;
}
