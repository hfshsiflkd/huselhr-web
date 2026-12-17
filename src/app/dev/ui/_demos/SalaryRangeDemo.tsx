import { SalaryRange } from "@/components/ui/SalaryRange";
import { DemoBlock, DemoGrid, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/SalaryRange/preview.html */
export function SalaryRangeDemo() {
  return (
    <DemoSection id="salaryrange" title="SalaryRange" source="SalaryRange">
      <DemoGrid>
        <DemoState caption="Муж">
          <SalaryRange salary={{ min: 2500000, max: 3500000, negotiable: false, period: "month" }} />
        </DemoState>
        <DemoState caption="Доод хэмжээ">
          <SalaryRange salary={{ min: 1800000, negotiable: false, period: "month" }} />
        </DemoState>
        <DemoState caption="Дээд хэмжээ">
          <SalaryRange salary={{ max: 3000000, negotiable: false, period: "month" }} />
        </DemoState>
        <DemoState caption="Тохиролцоно">
          <SalaryRange salary={{ negotiable: true, period: "month" }} />
        </DemoState>
      </DemoGrid>

      <DemoBlock title="Том (зарын дэлгэрэнгүй)">
        <DemoRow>
          <SalaryRange size="lg" salary={{ min: 2500000, max: 3500000, negotiable: false, period: "month" }} />
          <SalaryRange size="lg" salary={{ min: 80000, max: 100000, negotiable: false, period: "day" }} />
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
