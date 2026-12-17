import { Select } from "@/components/ui/Select";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Select/preview.html. Hover, фокусыг хулгана, Tab-аар шалгана. */
export function SelectDemo() {
  return (
    <DemoSection id="select" title="Select" source="Select">
      <DemoGrid>
        <DemoState caption="Энгийн" stretch>
          <Select label="Байршил">
            <option value="">Бүх байршил</option>
            <option value="bayanzurkh">Баянзүрх дүүрэг</option>
          </Select>
        </DemoState>
        <DemoState caption="Идэвхгүй" stretch>
          <Select label="Дүүрэг" disabled>
            <option value="">Эхлээд хот сонгоно уу</option>
          </Select>
        </DemoState>
        <DemoState caption="Ачаалж буй" stretch>
          <Select label="Ажил мэргэжил" busy />
        </DemoState>
        <DemoState caption="Алдаа" stretch>
          <Select label="Ажлын байрны түвшин" error="Түвшнээ сонгоно уу.">
            <option value="">Сонгоно уу</option>
          </Select>
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
