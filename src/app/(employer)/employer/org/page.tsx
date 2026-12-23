import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerOrgPanel } from "@/components/employer/Org";
export const metadata = { title: "Байгууллага" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerOrgPanel />
    </EmployerDashboard>
  );
}
