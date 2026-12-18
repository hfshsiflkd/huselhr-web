import { Dashboard } from "@/components/seeker/Dashboard";
import { Alerts } from "@/components/seeker/Alerts";
export const metadata = { title: "Зарын мэдэгдэл" };
export default function Page() {
  return (
    <Dashboard>
      <Alerts />
    </Dashboard>
  );
}
