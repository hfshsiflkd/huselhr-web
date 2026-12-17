import { SkeletonItem, SkeletonJobList, SkeletonStat } from "@/components/ui/Skeleton";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/**
 * design-system/components/Skeleton/preview.html. Контейнер aria-busy + шошготой, блокууд aria-hidden.
 * `prefers-reduced-motion` үед гялбахгүй (bundle.css).
 */
export function SkeletonDemo() {
  return (
    <DemoSection id="skeleton" title="Skeleton" source="Skeleton">
      <DemoBlock>
        <DemoState caption="JobCard" stretch>
          <SkeletonJobList card count={1} label="Зар ачаалж байна" />
        </DemoState>
      </DemoBlock>
      <DemoRow alignStart>
        <DemoState caption="Тоон үзүүлэлт" stretch>
          <SkeletonStat />
        </DemoState>
        <DemoState caption="CandidateCard, мэдэгдэл" stretch>
          <SkeletonItem />
        </DemoState>
      </DemoRow>
    </DemoSection>
  );
}
