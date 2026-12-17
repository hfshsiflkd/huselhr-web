import { Checkbox, CheckboxGroup } from "@/components/ui/Checkbox";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Checkbox/preview.html. Hover, фокусыг хулгана, Tab-аар шалгана. */
export function CheckboxDemo() {
  return (
    <DemoSection id="checkbox" title="Checkbox" source="Checkbox">
      <DemoRow alignStart>
        <DemoState caption="Энгийн">
          <Checkbox label="Худалдааны төлөөлөгч" count={5} />
        </DemoState>
        <DemoState caption="Сонгосон">
          <Checkbox label="Өдрийн ажил" count={2} defaultChecked />
        </DemoState>
        <DemoState caption="Тоогүй">
          <Checkbox label="Автомашингүй" />
        </DemoState>
        <DemoState caption="Идэвхгүй (0 илэрц)">
          <Checkbox label="Захирал" count={0} disabled />
        </DemoState>
      </DemoRow>

      <DemoBlock title="Алдаа: бүлгийн доор">
        <CheckboxGroup legend="Гэрээ" error="Нөхцөлийг зөвшөөрнө үү.">
          <Checkbox
            label="Үйлчилгээний нөхцөл, нууцлалын бодлогыг (хувилбар [ХУВИЛБАР]) уншиж зөвшөөрч байна"
            aria-invalid
          />
        </CheckboxGroup>
      </DemoBlock>
    </DemoSection>
  );
}
