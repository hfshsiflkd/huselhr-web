import { Dashboard } from "@/components/seeker/Dashboard";
import { Applications } from "@/components/seeker/Applications";
export const metadata = { title: "Илгээсэн өргөдөл" };
export default function Page() {
  return (
    <Dashboard>
      <Applications />
    </Dashboard>
  );
}
