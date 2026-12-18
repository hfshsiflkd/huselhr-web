import type { ReactNode } from "react";
import { PublicShell } from "@/components/layout/PublicShell";

/** Замын эрхийг proxy, хэрэглэгчийн цэсийг AuthProvider хариуцна. */
export default function EmployerLayout({ children }: { children: ReactNode }) {
  return <PublicShell role="employer">{children}</PublicShell>;
}
