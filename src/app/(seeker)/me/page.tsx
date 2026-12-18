import { Dashboard } from "@/components/seeker/Dashboard";
import { Overview } from "@/components/seeker/Overview";
export const metadata = { title: "Тойм" };
export default function Page() {
  return (
    <Dashboard>
      <Overview />
    </Dashboard>
  );
}
