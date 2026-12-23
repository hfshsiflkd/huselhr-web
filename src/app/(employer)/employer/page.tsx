import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerHome } from "@/components/employer/Home";
export const metadata = { title: "Самбар" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerHome />
    </EmployerDashboard>
  );
}
