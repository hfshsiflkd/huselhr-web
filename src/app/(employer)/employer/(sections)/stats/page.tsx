import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerStats } from "@/components/employer/Stats";
export const metadata = { title: "Статистик" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerStats />
    </EmployerDashboard>
  );
}
