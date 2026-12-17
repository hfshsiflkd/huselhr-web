"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { NotificationItem, Popover } from "@/components/ui/Popover";
import { Skeleton } from "@/components/ui/Skeleton";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

const initial = [
  { id: 1, unread: true, date: "Өнөөдөр", text: "[БАЙГУУЛЛАГЫН НЭР] танд ярилцлагын санал илгээлээ." },
  { id: 2, unread: true, date: "2 хоногийн өмнө", text: "«Худалдааны төлөөлөгч» зарт илгээсэн өргөдлийг тань үзлээ." },
  { id: 3, unread: false, date: "2026.12.09", text: "Анкет 30 хоног хүчинтэй. Самбараасаа сунгах боломжтой." },
];

/** design-system/components/Popover/preview.html. Esc эсвэл гадна дарахад хаагдаж, фокус хонх руу буцна. */
export function PopoverDemo() {
  const [items, setItems] = useState(initial);
  const unreadCount = items.filter((item) => item.unread).length;

  function markRead(id?: number) {
    setItems((list) => list.map((item) => (id === undefined || item.id === id ? { ...item, unread: false } : item)));
  }

  return (
    <DemoSection id="popover" title="Popover" source="Popover">
      <DemoBlock>
        <DemoRow alignStart>
          <DemoState caption="Мэдэгдлийн popover (уншаагүй = тод текст + цэг + далд текст)">
            <Popover.Root>
              <Popover.Trigger asChild>
                <IconButton
                  icon={Bell}
                  label={unreadCount > 0 ? `Мэдэгдэл, ${unreadCount} уншаагүй` : "Мэдэгдэл"}
                  badge={unreadCount > 0 ? { count: unreadCount, tone: "unread" } : undefined}
                />
              </Popover.Trigger>
              <Popover.Content
                title="Мэдэгдэл"
                action={<Popover.Action onClick={() => markRead()}>Бүгдийг уншсан болгох</Popover.Action>}
              >
                {items.map((item) => (
                  <NotificationItem key={item.id} unread={item.unread} date={item.date} onClick={() => markRead(item.id)}>
                    {item.text}
                  </NotificationItem>
                ))}
              </Popover.Content>
            </Popover.Root>
          </DemoState>

          <DemoState caption="Хоосон">
            <Popover.Root>
              <Popover.Trigger asChild>
                <IconButton icon={Bell} label="Мэдэгдэл" />
              </Popover.Trigger>
              <Popover.Content title="Мэдэгдэл">
                <div className="hr-empty">
                  <span className="hr-empty__icon">
                    <Icon icon={Bell} size={20} />
                  </span>
                  <p className="hr-empty__text">Шинэ мэдэгдэл алга.</p>
                </div>
              </Popover.Content>
            </Popover.Root>
          </DemoState>

          <DemoState caption="Ачаалж буй">
            <Popover.Root>
              <Popover.Trigger asChild>
                <IconButton icon={Bell} label="Мэдэгдэл" />
              </Popover.Trigger>
              <Popover.Content label="Мэдэгдэл">
                <div className="hr-x-popover-loading" role="status" aria-busy="true" aria-label="Ачаалж байна">
                  <Skeleton height={14} width="90%" />
                  <Skeleton height={12} width="40%" />
                  <Skeleton height={14} width="80%" />
                </div>
              </Popover.Content>
            </Popover.Root>
          </DemoState>
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
