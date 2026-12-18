import type { ReactNode } from "react";
import { PublicShell } from "@/components/layout/PublicShell";

/**
 * Ажил олгогчийн хүрээ (/employer/*). Хуудсууд ба нэвтрэлтийн шалгалт 6-р үе шатанд.
 * TODO(4, 6): session-аас `account`-ыг уншиж, нэвтрээгүй бол /login?next=… руу.
 */
export default function EmployerLayout({ children }: { children: ReactNode }) {
  return <PublicShell role="employer">{children}</PublicShell>;
}
