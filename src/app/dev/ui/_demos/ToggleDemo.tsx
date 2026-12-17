import { Toggle, ToggleControl } from "@/components/ui/Toggle";
import { DemoBlock, DemoNarrow, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Toggle/preview.html. Hover, фокусыг хулгана, Tab-аар шалгана. */
export function ToggleDemo() {
  return (
    <DemoSection id="toggle" title="Toggle" source="Toggle">
      <DemoRow>
        <DemoState caption="Унтраалттай">
          <ToggleControl label="SMS мэдэгдэл" />
        </DemoState>
        <DemoState caption="Асаалттай">
          <ToggleControl label="SMS мэдэгдэл" defaultChecked />
        </DemoState>
        <DemoState caption="Идэвхгүй">
          <ToggleControl label="SMS мэдэгдэл" disabled />
        </DemoState>
        <DemoState caption="Идэвхгүй, асаалттай">
          <ToggleControl label="SMS мэдэгдэл" disabled defaultChecked />
        </DemoState>
      </DemoRow>

      <DemoBlock title="Тохиргооны мөр">
        <DemoNarrow>
          <Toggle
            label="Анкетын хариу, урилгыг мэдэгдэх"
            hint="Ажил олгогч анкетыг тань үзэх, ярилцлагад урих үед."
            defaultChecked
          />
          <Toggle label="SMS-ээр мэдэгдэл авах" saving />
          <Toggle label="Имэйлээр мэдэгдэл авах" error="Хадгалж чадсангүй. Дахин оролдоно уу." />
        </DemoNarrow>
      </DemoBlock>
    </DemoSection>
  );
}
