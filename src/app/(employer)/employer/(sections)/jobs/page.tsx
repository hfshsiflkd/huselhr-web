import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerJobs } from "@/components/employer/Jobs";
export const metadata = { title: "Ажлын зарууд" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerJobs />
    </EmployerDashboard>
  );
}
