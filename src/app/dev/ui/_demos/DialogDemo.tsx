"use client";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Dialog } from "@/components/ui/Dialog";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

/**
 * design-system/components/Dialog/preview.html. Нээхэд фокус цонх руу орно, Tab цонхоос гарахгүй,
 * Esc эсвэл «Болих» хаана, хаагдахад фокус нээсэн товч руу буцна. Утсанд доороос гарна.
 */
export function DialogDemo() {
  return (
    <DemoSection id="dialog" title="Dialog" source="Dialog">
      <DemoBlock title="Улбар шар үйлдлийг үргэлжлүүлж байгаа тул эцсийн товч cta">
        <DemoRow>
          <DemoState caption="md 520px">
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <Button variant="cta">Анкет илгээх</Button>
              </Dialog.Trigger>
              <Dialog.Content title="Анкет илгээх">
                <Dialog.Body>
                  <Dialog.Description>Борлуулалтын менежер · [БАЙГУУЛЛАГЫН НЭР]</Dialog.Description>
                  <Checkbox label="Анкетаа хавсаргах (сүүлд 2026.12.10 шинэчилсэн)" defaultChecked />
                </Dialog.Body>
                <Dialog.Footer>
                  <Dialog.Close asChild>
                    <Button variant="sec">Болих</Button>
                  </Dialog.Close>
                  <Button variant="cta">Анкет илгээх</Button>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Root>
          </DemoState>

          <DemoState caption="Гараар туршина уу">
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <Button variant="sec">Цонх нээх</Button>
              </Dialog.Trigger>
              <Dialog.Content title="Туршилт">
                <Dialog.Body>
                  <span>Esc дарж хаана уу.</span>
                </Dialog.Body>
                <Dialog.Footer>
                  <Dialog.Close asChild>
                    <Button variant="sec">Болих</Button>
                  </Dialog.Close>
                  <Dialog.Close asChild>
                    <Button>Ойлголоо</Button>
                  </Dialog.Close>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Root>
          </DemoState>

          <DemoState caption="lg 720px">
            <Dialog.Root>
              <Dialog.Trigger asChild>
                <Button variant="sec">Том цонх</Button>
              </Dialog.Trigger>
              <Dialog.Content title="Горилогчийн анкет" size="lg">
                <Dialog.Body>
                  <span>[ОВОГ НЭР] · Худалдааны төлөөлөгч</span>
                </Dialog.Body>
                <Dialog.Footer>
                  <Dialog.Close asChild>
                    <Button variant="sec">Хаах</Button>
                  </Dialog.Close>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Root>
          </DemoState>
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
