import { EmployerDashboard } from "@/components/employer/Dashboard";
import { Applications } from "@/components/employer/candidates/Applications";
export const metadata = { title: "Ирсэн өргөдөл" };
export default function Page() {
  return (
    <EmployerDashboard>
      <Applications />
    </EmployerDashboard>
  );
}
