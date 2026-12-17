"use client";

import { useRef, useState } from "react";
import { CircleX, Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { IconButton } from "@/components/ui/IconButton";
import { Menu } from "@/components/ui/Menu";
import { Radio, RadioGroup } from "@/components/ui/Radio";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * design-system/components/ConfirmDialog/preview.html. Нээхэд фокус «Болих» дээр; Esc ба «Болих» цуцална,
 * фокус нээсэн товч руу буцна. «Ачаалж буй + алдаа»: эхний оролдлого алдаа өгнө, дараагийнх нь амжилттай.
 */
export function ConfirmDialogDemo() {
  const [closeError, setCloseError] = useState<string>();
  const attempts = useRef(0);
  const [menuConfirmOpen, setMenuConfirmOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  async function closeAd() {
    setCloseError(undefined);
    await wait(1500);
    attempts.current += 1;
    if (attempts.current % 2 === 1) {
      setCloseError("Хааж чадсангүй. Дахин оролдоно уу.");
      return false;
    }
    setCloseError(undefined);
    return true;
  }

  return (
    <DemoSection id="confirmdialog" title="ConfirmDialog" source="ConfirmDialog">
      <DemoBlock>
        <DemoRow>
          <DemoState caption="Буцаах боломжгүй үйлдэл, шалтгаантай">
            <ConfirmDialog
              trigger={<Button variant="sec">Татгалзах</Button>}
              title="Саналаас татгалзах уу?"
              description="[БАЙГУУЛЛАГЫН НЭР]-ийн ярилцлагын санал хаагдана. Энэ үйлдлийг буцаах боломжгүй."
              confirmLabel="Татгалзах"
              onConfirm={() => {}}
            >
              <RadioGroup
                legend={
                  <>
                    Шалтгаан <span className="hr-opt">(заавал биш)</span>
                  </>
                }
              >
                <Radio name="decline-reason" label="Өөр ажилд орсон" />
                <Radio name="decline-reason" label="Цалин, нөхцөл тохирохгүй" />
                <Radio name="decline-reason" label="Бусад" />
              </RadioGroup>
            </ConfirmDialog>
          </DemoState>

          <DemoState caption="Ачаалж буй + алдаа">
            <ConfirmDialog
              trigger={<Button variant="sec">Зарыг хаах</Button>}
              title="Зарыг хаах уу?"
              description="«Худалдааны төлөөлөгч» зар ажил горилогчдод харагдахгүй болно."
              confirmLabel="Хаах"
              confirmingLabel="Хааж байна…"
              error={closeError}
              onConfirm={closeAd}
              onOpenChange={(open) => {
                if (!open) setCloseError(undefined);
              }}
            />
          </DemoState>

          <DemoState caption="Menu-ээс нээх (фокус ⋯ товч руу буцна)">
            <Menu.Root>
              <Menu.Trigger asChild>
                <IconButton ref={menuTriggerRef} icon={Ellipsis} label="Зарын үйлдэл" />
              </Menu.Trigger>
              <Menu.Content label="Зарын үйлдэл">
                <Menu.Item icon={CircleX} tone="danger" onSelect={() => setMenuConfirmOpen(true)}>
                  Хаах (ажилтнаа авсан)
                </Menu.Item>
              </Menu.Content>
            </Menu.Root>
            <ConfirmDialog
              open={menuConfirmOpen}
              onOpenChange={setMenuConfirmOpen}
              returnFocusRef={menuTriggerRef}
              title="Зарыг хаах уу?"
              description="«Худалдааны төлөөлөгч» зар ажил горилогчдод харагдахгүй болно."
              confirmLabel="Хаах"
              onConfirm={() => {}}
            />
          </DemoState>
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
