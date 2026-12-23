import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerMessages } from "@/components/employer/Messages";
export const metadata = { title: "Мэдээлэл солилцох" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerMessages />
    </EmployerDashboard>
  );
}
