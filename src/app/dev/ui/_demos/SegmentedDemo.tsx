import { Segmented, type SegmentedOption } from "@/components/ui/Segmented";
import { DemoBlock, DemoSection, DemoState } from "../_kit/Demo";

const stages: SegmentedOption[] = [
  { value: "all", label: "Бүгд" },
  { value: "new", label: "Шинэ" },
  { value: "seen", label: "Үзсэн" },
  { value: "interview", label: "Ярилцлага" },
];

/** design-system/components/Segmented/preview.html. Hover-ийг хулгана, Tab ба ←→ Home End-ээр шалгана. */
export function SegmentedDemo() {
  return (
    <DemoSection id="segmented" title="Segmented" source="Segmented">
      <DemoBlock>
        <DemoState caption="Энгийн (сонгогдсон = brand дэвсгэр)">
          <Segmented label="Шат" options={stages} defaultValue="all" />
        </DemoState>
        <DemoState caption="Идэвхгүй сонголт">
          <Segmented
            label="Шат"
            options={stages.map((option) => (option.value === "interview" ? { ...option, disabled: true } : option))}
            defaultValue="all"
          />
        </DemoState>
        <DemoState caption="Давтамж">
          <Segmented
            label="Давтамж"
            options={[
              { value: "daily", label: "Өдөр бүр" },
              { value: "weekly", label: "7 хоног бүр" },
            ]}
            defaultValue="daily"
          />
        </DemoState>
      </DemoBlock>
    </DemoSection>
  );
}
