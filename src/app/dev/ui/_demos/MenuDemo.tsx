"use client";

import {
  Bookmark,
  CalendarPlus,
  CircleX,
  Copy,
  Ellipsis,
  FileText,
  House,
  LogOut,
  Pause,
  Pencil,
  Play,
  Send,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Menu } from "@/components/ui/Menu";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/**
 * design-system/components/Menu/preview.html. Hover, фокусын төлөвийг хулгана, гараар шалгана:
 * Enter/Space/↓ нээнэ, ↑↓ Home End шилжинэ, Esc хааж фокусыг товч руу буцаана.
 */
export function MenuDemo() {
  return (
    <DemoSection id="menu" title="Menu" source="Menu">
      <DemoBlock title="Гараар: Enter эсвэл ↓ нээнэ, ↑↓ Home End шилжинэ, Enter сонгоно, Esc хаана">
        <DemoRow alignStart>
          <DemoState caption="Зарын үйлдлийн цэс (⋯): идэвхгүй «Дахин нийтлэх»">
            <Menu.Root>
              <Menu.Trigger asChild>
                <IconButton icon={Ellipsis} label="Зарын үйлдэл" />
              </Menu.Trigger>
              <Menu.Content label="Зарын үйлдэл">
                <Menu.Item icon={FileText}>Зарыг харах</Menu.Item>
                <Menu.Item icon={Pencil}>Засах</Menu.Item>
                <Menu.Item icon={Copy}>Хуулбарлах</Menu.Item>
                <Menu.Item icon={CalendarPlus}>30 хоног сунгах</Menu.Item>
                <Menu.Item icon={Pause}>Түр зогсоох</Menu.Item>
                <Menu.Item icon={Play} disabled>
                  Дахин нийтлэх
                </Menu.Item>
                <Menu.Separator />
                <Menu.Item icon={CircleX} tone="danger">
                  Хаах (ажилтнаа авсан)
                </Menu.Item>
              </Menu.Content>
            </Menu.Root>
          </DemoState>

          <DemoState caption="Хэрэглэгчийн цэс">
            <Menu.Root>
              <Menu.Trigger asChild>
                <Button variant="sec" icon={User}>
                  Хэрэглэгчийн цэс
                </Button>
              </Menu.Trigger>
              <Menu.Content header={<Menu.Header title="[ОВОГ НЭР]" hint="Ажил горилогч" />}>
                <Menu.Item icon={House}>Миний самбар</Menu.Item>
                <Menu.Item icon={User}>Миний анкет</Menu.Item>
                <Menu.Item icon={Send}>Илгээсэн өргөдөл</Menu.Item>
                <Menu.Item icon={Bookmark}>Хадгалсан зар</Menu.Item>
                <Menu.Separator />
                <Menu.Item icon={LogOut}>Гарах</Menu.Item>
              </Menu.Content>
            </Menu.Root>
          </DemoState>
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
