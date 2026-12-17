import { Radio, RadioGroup } from "@/components/ui/Radio";
import { DemoBlock, DemoGrid, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Radio/preview.html. Hover, фокусыг хулгана, Tab ба сумаар шалгана. */
export function RadioDemo() {
  return (
    <DemoSection id="radio" title="Radio" source="Radio">
      <DemoRow alignStart>
        <DemoState caption="Жагсаалт (hr-check): сонгосон, идэвхгүй">
          <RadioGroup legend="Ажлын цаг">
            <Radio name="demo-hours" value="full" label="Бүтэн цагийн" defaultChecked />
            <Radio name="demo-hours" value="part" label="Бүтэн бус цагийн" />
            <Radio name="demo-hours" value="hourly" label="Цагийн" />
            <Radio name="demo-hours" value="shift" label="Ээлжийн (одоогоор байхгүй)" disabled />
          </RadioGroup>
        </DemoState>
        <DemoState caption="Сонголтын карт (hr-choice): сонгосон" stretch>
          <RadioGroup legend="Хэрэглэгчийн төрөл" hideLegend>
            <DemoGrid>
              <Radio
                name="demo-role"
                value="seeker"
                variant="choice"
                label="Ажил горилогч"
                description="Утасны дугаараар нэвтэрнэ"
                defaultChecked
              />
              <Radio
                name="demo-role"
                value="employer"
                variant="choice"
                label="Ажил олгогч"
                description="Регистрийн дугаараар нэвтэрнэ"
              />
            </DemoGrid>
          </RadioGroup>
        </DemoState>
      </DemoRow>

      <DemoBlock title="Алдаа">
        <RadioGroup legend="Шалтгаан" error="Шалтгаанаа сонгоно уу.">
          <Radio name="demo-reason" value="fee" variant="choice" label="Ажилд орохын тулд төлбөр шаардсан" />
        </RadioGroup>
      </DemoBlock>
    </DemoSection>
  );
}
