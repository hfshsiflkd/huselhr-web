import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerExtra } from "@/components/employer/Extra";
export const metadata = { title: "Нэмэлт үйлчилгээ" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerExtra />
    </EmployerDashboard>
  );
}
