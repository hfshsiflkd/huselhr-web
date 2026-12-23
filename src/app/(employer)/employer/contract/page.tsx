import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerContract } from "@/components/employer/Contract";
export const metadata = { title: "Гэрээ, төлбөр" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerContract />
    </EmployerDashboard>
  );
}
