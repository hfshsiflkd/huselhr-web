import type { ReactNode } from "react";
import { PublicShell } from "@/components/layout/PublicShell";

/** Замын эрхийг proxy, хэрэглэгчийн цэсийг AuthProvider хариуцна. */
export default function SeekerLayout({ children }: { children: ReactNode }) {
  return <PublicShell role="seeker">{children}</PublicShell>;
}
