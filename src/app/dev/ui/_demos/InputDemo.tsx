import { Input } from "@/components/ui/Input";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Input/preview.html (Field: шошго, тайлбар, алдаа, заавал биш). */
export function InputDemo() {
  return (
    <DemoSection id="input" title="Input, Field" source="Input">
      <DemoGrid>
        <DemoState caption="Энгийн" stretch>
          <Input label="Утасны дугаар" type="tel" inputMode="numeric" placeholder="99112233" hint="8 оронтой дугаар" />
        </DemoState>
        <DemoState caption="Утгатай" stretch>
          <Input label="Утасны дугаар" type="tel" inputMode="numeric" defaultValue="9911" placeholder="99112233" />
        </DemoState>
        <DemoState caption="Идэвхгүй" stretch>
          <Input label="Регистрийн дугаар" placeholder="Бүртгэлээс автоматаар" disabled />
        </DemoState>
        <DemoState caption="Ачаалж буй" stretch>
          <Input label="Регистрийн дугаар" defaultValue="1234" busy hint="Бүртгэлээс шалгаж байна…" />
        </DemoState>
        <DemoState caption="Алдаа" stretch>
          <Input label="Утасны дугаар" defaultValue="9911" error="Утасны дугаар 8 оронтой байна." />
        </DemoState>
        <DemoState caption="Заавал биш" stretch>
          <Input label="Имэйл" type="email" optional placeholder="name@example.mn" />
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
