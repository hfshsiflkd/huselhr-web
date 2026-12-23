import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerHome } from "@/components/employer/Home";
import { EmployerHomeData } from "@/lib/api/queries/prefetch";
export const metadata = { title: "Самбар" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerHomeData>
        <EmployerHome />
      </EmployerHomeData>
    </EmployerDashboard>
  );
}
