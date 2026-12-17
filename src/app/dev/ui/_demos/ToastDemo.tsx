"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Toast, ToastAboveBar, ToastProvider, ToastRegion, useToast } from "@/components/ui/Toast";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

function noop() {}

/** Жинхэнэ toast: 10 сек, hover/фокус дээр зогсоно, Esc, F8-аар бүс рүү. */
function LiveToasts() {
  const toast = useToast();
  const [note, setNote] = useState("");
  const [aboveBar, setAboveBar] = useState(false);

  return (
    <DemoRow alignStart>
      <DemoState caption="Гараар туршина уу: 10 секундэд алга болно, хулгана эсвэл фокус дээр байхад зогсоно">
        <DemoRow>
          <Button
            variant="sec"
            onClick={() => {
              setNote("");
              toast.show({
                text: "Зарыг хадгаласнаас хаслаа",
                action: { label: "Буцаах", onClick: () => setNote("Буцаагдлаа") },
              });
            }}
          >
            Зар хадгалахаа болих
          </Button>
          <Button
            variant="sec"
            onClick={() => {
              setNote("");
              toast.show({
                tone: "error",
                text: "Хадгалж чадсангүй. Интернэт холболтоо шалгана уу.",
                action: { label: "Дахин оролдох", onClick: noop },
              });
            }}
          >
            Хадгалах
          </Button>
          <span className="hr-hint" aria-live="polite">
            {note}
          </span>
        </DemoRow>
      </DemoState>
      <DemoState caption="Утсанд: доод цэс (60px) ба наалттай «Анкет илгээх» мөрийн (64px) дээр">
        <Button variant="sec" pressed={aboveBar} onClick={() => setAboveBar((value) => !value)}>
          Наалттай мөртэй хуудас
        </Button>
        {aboveBar && <ToastAboveBar />}
      </DemoState>
    </DemoRow>
  );
}

/** design-system/components/Toast/preview.html. Демо өөрийн ToastProvider-тэй. */
export function ToastDemo() {
  return (
    <DemoSection id="toast" title="Toast" source="Toast">
      <DemoBlock>
        <DemoState caption="Амжилт + Буцаах">
          <Toast text="Зарыг хадгаласнаас хаслаа" action={{ label: "Буцаах", onClick: noop }} onClose={noop} />
        </DemoState>
        <DemoState caption="Алдаа + Дахин оролдох (role=alert)">
          <Toast
            tone="error"
            text="Хадгалж чадсангүй. Интернэт холболтоо шалгана уу."
            action={{ label: "Дахин оролдох", onClick: noop }}
            onClose={noop}
          />
        </DemoState>
        <DemoState caption="Энгийн">
          <Toast text="Анкет илгээгдлээ" onClose={noop} />
        </DemoState>
      </DemoBlock>

      <DemoBlock>
        <ToastProvider>
          <LiveToasts />
          <ToastRegion />
        </ToastProvider>
      </DemoBlock>
    </DemoSection>
  );
}
