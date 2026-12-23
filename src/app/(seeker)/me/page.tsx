import { Dashboard } from "@/components/seeker/Dashboard";
import { Overview } from "@/components/seeker/Overview";
import { SeekerOverviewData } from "@/lib/api/queries/prefetch";

export const metadata = { title: "Тойм" };
/** Хүрээ, үндсэн агуулга нэг дор: Suspense солилтгүй (D-018). */
export const instant = false;

export default function Page() {
  return (
    <SeekerOverviewData>
      <Dashboard>
        <Overview />
      </Dashboard>
    </SeekerOverviewData>
  );
}
