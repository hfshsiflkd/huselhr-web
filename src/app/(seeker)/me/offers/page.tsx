import { Dashboard } from "@/components/seeker/Dashboard";
import { Offers } from "@/components/seeker/Offers";
export const metadata = { title: "Ирсэн санал" };
export default function Page() {
  return (
    <Dashboard>
      <Offers />
    </Dashboard>
  );
}
