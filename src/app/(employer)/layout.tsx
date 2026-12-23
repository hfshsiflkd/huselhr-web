import type { ReactNode } from "react";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata = { title: "Ажил олгогчийн самбар", robots: { index: false, follow: false } };

/** Замын эрхийг proxy, хэрэглэгчийн цэсийг AuthProvider хариуцна. */
export default function EmployerLayout({ children }: { children: ReactNode }) {
  return <PublicShell role="employer">{children}</PublicShell>;
}
