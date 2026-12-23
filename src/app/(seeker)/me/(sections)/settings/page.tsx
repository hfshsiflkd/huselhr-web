import { Dashboard } from "@/components/seeker/Dashboard";
import { Settings } from "@/components/seeker/Settings";
export const metadata = { title: "Тохиргоо" };
export default function Page() {
  return (
    <Dashboard>
      <Settings />
    </Dashboard>
  );
}
