import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerHome } from "@/components/employer/Home";
import { EmployerHomeData } from "@/lib/api/queries/prefetch";

export const metadata = { title: "Самбар" };
/** Хүрээ, үндсэн агуулга нэг дор: Suspense солилтгүй (D-018). */
export const instant = false;

export default function Page() {
  return (
    <EmployerHomeData>
      <EmployerDashboard>
        <EmployerHome />
      </EmployerDashboard>
    </EmployerHomeData>
  );
}
