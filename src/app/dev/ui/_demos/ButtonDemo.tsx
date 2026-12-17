import { Bookmark, Check, CircleAlert, Search, Upload } from "lucide-react";
import { Button, ButtonDone, type ButtonVariant } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Icon } from "@/components/ui/Icon";
import { DemoBlock, DemoDark, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

const rows: Array<{ variant: ButtonVariant; text: string }> = [
  { variant: "pri", text: "Хадгалах" },
  { variant: "sec", text: "Болих" },
  { variant: "cta", text: "Анкет илгээх" },
  { variant: "ghost", text: "Дэлгэрэнгүй" },
  { variant: "danger", text: "Устгах" },
];

/** design-system/components/Button/preview.html. Hover, фокусыг хулгана, Tab-аар шалгана. */
export function ButtonDemo() {
  return (
    <DemoSection id="button" title="Button, IconButton" source="Button">
      <DemoBlock>
        {rows.map(({ variant, text }) => (
          <DemoRow key={variant}>
            <DemoState caption={`${variant} · Энгийн`}>
              <Button variant={variant}>{text}</Button>
            </DemoState>
            <DemoState caption="Идэвхгүй">
              <Button variant={variant} disabled>
                {text}
              </Button>
            </DemoState>
            <DemoState caption="Ачаалж буй">
              <Button variant={variant} loading>
                {text}
              </Button>
            </DemoState>
          </DemoRow>
        ))}
      </DemoBlock>

      <DemoBlock title="Хар хөх дэвсгэр дээр (hero): light — цагаан дэвсгэр, хар хөх текст, шар фокус">
        <DemoDark>
          <DemoState caption="Энгийн">
            <Button variant="light" size="lg" icon={Search}>
              Хайх
            </Button>
          </DemoState>
          <DemoState caption="Ачаалж буй">
            <Button variant="light" size="lg" loading loadingText="Хайж байна…">
              Хайх
            </Button>
          </DemoState>
          <DemoState caption="gold (Gateway)">
            <Button variant="gold" size="lg">
              [ХОЛБООНЫ САЙТЫН ХАЯГ]
            </Button>
          </DemoState>
        </DemoDark>
      </DemoBlock>

      <DemoBlock title="Хэмжээ: sm 36 (товших талбай 44) · md 44 · lg 52">
        <DemoRow>
          <Button size="sm">Жижиг</Button>
          <Button>Дунд</Button>
          <Button size="lg">Том</Button>
        </DemoRow>
      </DemoBlock>

      <DemoBlock title="Алдаа: илгээх амжилтгүй болсны дараа товч хэвийн байдалдаа орж, доор нь шалтгаан гарна">
        <DemoState caption="Алдаа">
          <Button variant="cta">Анкет илгээх</Button>
          <span className="hr-error-text" role="alert">
            <Icon icon={CircleAlert} size={14} />
            Илгээж чадсангүй. Интернэт холболтоо шалгаад дахин оролдоно уу.
          </span>
        </DemoState>
      </DemoBlock>

      <DemoBlock title="Тусгай төлөв">
        <DemoRow>
          <DemoState caption="Илгээсэн (done)">
            <ButtonDone icon={Check}>Илгээсэн</ButtonDone>
          </DemoState>
          <DemoState caption="Дарагдсан (aria-pressed)">
            <Button variant="sec" size="sm" pressed>
              Дагаж байна
            </Button>
          </DemoState>
          <DemoState caption="Дүрстэй">
            <Button variant="sec" icon={Upload}>
              Файл хавсаргах
            </Button>
          </DemoState>
        </DemoRow>
      </DemoBlock>

      <DemoBlock title="IconButton 44×44">
        <DemoRow>
          <DemoState caption="Энгийн">
            <IconButton icon={Bookmark} label="Хадгалах" />
          </DemoState>
          <DemoState caption="Дарагдсан">
            <IconButton icon={Bookmark} label="Хадгалсан" pressed />
          </DemoState>
          <DemoState caption="Идэвхгүй">
            <IconButton icon={Bookmark} label="Хадгалах" disabled />
          </DemoState>
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
