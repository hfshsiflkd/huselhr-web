import { Dashboard } from "@/components/seeker/Dashboard";
import { Saved } from "@/components/seeker/Saved";
export const metadata = { title: "Хадгалсан зар" };
export default function Page() {
  return (
    <Dashboard>
      <Saved />
    </Dashboard>
  );
}
