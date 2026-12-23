import { ErrorState } from "@/components/ui/ErrorState";
import { SkeletonItem } from "@/components/ui/Skeleton";

/** Самбарын хэсгийн ачаалах, алдааны төлөв. */
export function PanelLoading({ title }: { title: string }) {
  return (
    <>
      <h1 className="hr-sr">{title}</h1>
      <SkeletonItem />
      <SkeletonItem />
      <SkeletonItem />
    </>
  );
}
export function PanelError({ retry }: { retry?: () => void }) {
  return (
    <section className="hr-card">
      <ErrorState title="Мэдээлэл ачаалж чадсангүй" headingLevel={1} onRetry={retry} />
    </section>
  );
}
