import { EmployerDashboard } from "@/components/employer/Dashboard";
import { Pool } from "@/components/employer/candidates/Pool";
export const metadata = { title: "Горилогчийн сан" };
export default function Page() {
  return (
    <EmployerDashboard>
      <Pool />
    </EmployerDashboard>
  );
}
