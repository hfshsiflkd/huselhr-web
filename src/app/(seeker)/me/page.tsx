import { Dashboard } from "@/components/seeker/Dashboard";
import { Overview } from "@/components/seeker/Overview";
import { SeekerOverviewData } from "@/lib/api/queries/prefetch";
export const metadata = { title: "Тойм" };
export default function Page() {
  return (
    <Dashboard>
      <SeekerOverviewData>
        <Overview />
      </SeekerOverviewData>
    </Dashboard>
  );
}
