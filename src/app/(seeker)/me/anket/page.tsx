import { Dashboard } from "@/components/seeker/Dashboard";
import { Anket } from "@/components/seeker/Anket";
export const metadata = { title: "Миний анкет" };
export default function Page() {
  return (
    <Dashboard>
      <Anket />
    </Dashboard>
  );
}
