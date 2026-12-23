import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerPost } from "@/components/employer/post/Post";
export const metadata = { title: "Зар оруулах" };
export default function Page() {
  return (
    <EmployerDashboard>
      <EmployerPost />
    </EmployerDashboard>
  );
}
