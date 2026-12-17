import { Bell } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Badge/preview.html. Цэсний мөрийн жишээг Tabs демо харуулна. */
export function BadgeDemo() {
  return (
    <DemoSection id="badge" title="Badge" source="Badge">
      <DemoRow>
        <DemoState caption="Уншаагүй (badge-unread)">
          <Badge count={3} tone="unread" />
        </DemoState>
        <DemoState caption="Тоо ширхэг (brand)">
          <Badge count={12} />
        </DemoState>
        <DemoState caption="99-өөс их">
          <Badge count={120} tone="unread" />
        </DemoState>
        <DemoState caption="Дүрстэй товч дээр">
          <IconButton icon={Bell} label="Мэдэгдэл, 2 уншаагүй" badge={{ count: 2, tone: "unread" }} />
        </DemoState>
      </DemoRow>
    </DemoSection>
  );
}
