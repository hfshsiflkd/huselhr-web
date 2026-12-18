import { Dashboard } from "@/components/seeker/Dashboard";
import { Matches } from "@/components/seeker/Matches";
export const metadata = { title: "Танд тохирох зар" };
export default function Page() {
  return (
    <Dashboard>
      <Matches />
    </Dashboard>
  );
}
