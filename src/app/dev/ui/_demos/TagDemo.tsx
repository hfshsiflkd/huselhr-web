import { Award } from "lucide-react";
import { Chip, Tag } from "@/components/ui/Tag";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Tag/preview.html. */
export function TagDemo() {
  return (
    <DemoSection id="tag" title="Tag, Chip" source="Tag">
      <DemoBlock title="md 24px">
        <DemoRow>
          <Tag>Гүйцэтгэх ажилтан</Tag>
          <Tag tone="urgent">Яаралтай</Tag>
          <Tag tone="new">Шинэ</Tag>
          <Tag tone="supporter" icon={Award}>
            Дэмжигч · 2025 оноос
          </Tag>
          <Tag tone="ok">Нийтлэгдсэн</Tag>
          <Tag tone="warn">Хянагдаж байна</Tag>
          <Tag tone="bad">Буцаагдсан</Tag>
          <Tag tone="outline">+3</Tag>
        </DemoRow>
      </DemoBlock>
      <DemoBlock title="sm 20px — гарчгийн дэргэдэх тэмдэглэгээ">
        <DemoRow>
          <Tag size="sm" tone="urgent">
            Яаралтай
          </Tag>
          <Tag size="sm" tone="new">
            Шинэ
          </Tag>
          <Tag size="sm">Үзсэн</Tag>
        </DemoRow>
      </DemoBlock>
      <DemoBlock title="Шүүлтүүрийн chip (хасах товчтой)">
        <DemoRow>
          <DemoState caption="Энгийн">
            <Chip removeLabel="Баянзүрх дүүрэг шүүлтүүрийг хасах">Баянзүрх дүүрэг</Chip>
          </DemoState>
          <DemoState caption="Урт утга">
            <Chip removeLabel="Цалин: 1,500,000₮-аас шүүлтүүрийг хасах">Цалин: 1,500,000₮-аас</Chip>
          </DemoState>
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
