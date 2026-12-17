"use client";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Sheet } from "@/components/ui/Sheet";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/**
 * design-system/components/Sheet/preview.html. Нэг Sheet: desktop/таблетад баруун талаас 400px,
 * утсанд (≤767px) доороос. Фокус дотор эргэлдэнэ, Esc хааж фокусыг товч руу буцаана.
 */
export function SheetDemo() {
  return (
    <DemoSection id="sheet" title="Sheet" source="Sheet">
      <DemoBlock title="Desktop: баруун талаас (400px) · Утас: доороос">
        <DemoRow>
          <DemoState caption="Тусламж">
            <Sheet.Root>
              <Sheet.Trigger asChild>
                <Button variant="sec">Тусламж</Button>
              </Sheet.Trigger>
              <Sheet.Content title="Тусламж">
                <Sheet.Body>
                  <Sheet.Description>Асуулт, санал хүсэлтээ бичнэ үү.</Sheet.Description>
                  <Input label="Утас" placeholder="99112233" />
                </Sheet.Body>
                <Sheet.Footer>
                  <Sheet.Close asChild>
                    <Button block>Илгээх</Button>
                  </Sheet.Close>
                </Sheet.Footer>
              </Sheet.Content>
            </Sheet.Root>
          </DemoState>

          <DemoState caption="Шүүлтүүр">
            <Sheet.Root>
              <Sheet.Trigger asChild>
                <Button variant="sec">Шүүлтүүр</Button>
              </Sheet.Trigger>
              <Sheet.Content title="Шүүлтүүр">
                <Sheet.Body>
                  <Checkbox label="Өдрийн ажил" defaultChecked />
                  <Checkbox label="Автомашингүй" />
                </Sheet.Body>
                <Sheet.Footer>
                  <Sheet.Close asChild>
                    <Button block>18 зар харах</Button>
                  </Sheet.Close>
                </Sheet.Footer>
              </Sheet.Content>
            </Sheet.Root>
          </DemoState>
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
