"use client";

import { WifiOff } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Banner, Notice } from "@/components/ui/Notice";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

function retry() {
  // Демо: жинхэнэ хуудсанд дахин ачаална (error.tsx-ийн reset).
}

/** design-system/components/ErrorState/preview.html: хэсэг, хуудас (500), маягт, офлайн баннер. */
export function ErrorStateDemo() {
  return (
    <DemoSection id="errorstate" title="ErrorState" source="ErrorState">
      <DemoGrid>
        <DemoState caption="Жагсаалт ачаалагдаагүй (inline)" stretch>
          <div className="hr-card">
            <ErrorState
              alert
              title="Зар ачаалж чадсангүй"
              text="Интернэт холболтоо шалгаад дахин оролдоно уу."
              onRetry={retry}
            />
          </div>
        </DemoState>
        <DemoState caption="Хуудасны түвшин (500)" stretch>
          <div className="hr-card">
            <ErrorState
              level="page"
              title="Систем түр саатлаа"
              text="Бид засаж байна. Хэдэн минутын дараа дахин оролдоно уу. Яаралтай бол [ХОЛБОО БАРИХ УТАС]."
              onRetry={retry}
            >
              <ButtonLink href="/" variant="sec">
                Нүүр хуудас
              </ButtonLink>
            </ErrorState>
          </div>
        </DemoState>
        <DemoState caption="Маягт илгээгдээгүй" stretch>
          <Notice tone="bad" role="alert" title="Анкет илгээгдсэнгүй">
            Сүлжээний алдаа гарлаа. Бөглөсөн мэдээлэл хадгалагдсан тул «Анкет илгээх» товчийг дахин дарна уу.
          </Notice>
        </DemoState>
        <DemoState caption="Офлайн баннер (хуудасны дээд хэсэгт)" stretch>
          <Banner icon={WifiOff} role="status">
            Интернэт холболт тасарлаа. Холбогдмогц автоматаар үргэлжилнэ.
          </Banner>
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
