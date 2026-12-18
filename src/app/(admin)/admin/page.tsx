import { PublicShell } from "@/components/layout/PublicShell";
import { SessionLanding } from "@/components/auth/SessionLanding";
export default function Page() {
  return (
    <PublicShell>
      <SessionLanding />
    </PublicShell>
  );
}
