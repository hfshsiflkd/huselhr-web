import { Textarea } from "@/components/ui/Textarea";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Textarea/preview.html (+ README-ийн тоолуур). Hover, фокусыг хулгана, Tab-аар шалгана. */
export function TextareaDemo() {
  return (
    <DemoSection id="textarea" title="Textarea" source="Textarea">
      <DemoGrid>
        <DemoState caption="Энгийн" stretch>
          <Textarea
            label="Гүйцэтгэх үүрэг"
            placeholder="Мөр бүрт нэг үүрэг"
            hint="Мөр бүр жагсаалтын нэг зүйл болно."
          />
        </DemoState>
        <DemoState caption="Заавал биш" stretch>
          <Textarea label="Нэмэлт тайлбар" optional placeholder="Юу болсныг товч бичнэ үү" />
        </DemoState>
        <DemoState caption="Алдаа" stretch>
          <Textarea label="Гүйцэтгэх үүрэг" error="Гүйцэтгэх үүргийг бичнэ үү." />
        </DemoState>
        <DemoState caption="Идэвхгүй" stretch>
          <Textarea label="Ажил олгогчийн хариу" disabled defaultValue="Хаагдсан зарт хариу бичих боломжгүй." />
        </DemoState>
        <DemoState caption="Ачаалж буй (автоматаар хадгалах)" stretch>
          <Textarea label="Миний тэмдэглэл" defaultValue="Утсаар ярьсан." saveStatus="saving" />
        </DemoState>
        <DemoState caption="Хадгалагдсан" stretch>
          <Textarea label="Миний тэмдэглэл" defaultValue="Утсаар ярьсан." saveStatus="saved" />
        </DemoState>
        <DemoState caption="Тэмдэгтийн хязгаартай (README: «0 / 500»)" stretch>
          <Textarea label="Гүйцэтгэх үүрэг" hint="Мөр бүр жагсаалтын нэг зүйл болно." maxLength={500} />
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
