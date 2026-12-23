import { EmployerDashboard } from "@/components/employer/Dashboard";
import { EmployerJobEdit } from "@/components/employer/post/Post";
export const metadata = { title: "Зар засах" };
/** Зарын дугаар build үед мэдэгдэхгүй, толгойн цэс `usePathname` уншдаг тул хүсэлтийн үед render хийнэ. */
export const instant = false;
export default async function Page({ params }: PageProps<"/employer/jobs/[id]/edit">) {
  const { id } = await params;
  return (
    <EmployerDashboard>
      <EmployerJobEdit id={id} />
    </EmployerDashboard>
  );
}
