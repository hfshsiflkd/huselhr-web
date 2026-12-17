"use client";

import { Check, CircleAlert, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { OtpInput, OtpResend } from "@/components/ui/OtpInput";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

/** Демо утга. Апп-д src/config/auth.ts-ээс (backend-ийн тохиргоо) авна. */
const DEMO_RESEND_SECONDS = 60;

/**
 * design-system/components/OtpInput/preview.html. Фокусыг Tab-аар шалгана.
 * Notice-ийг preview-ийн markup-аар (hr-notice) зурав.
 */
export function OtpInputDemo() {
  return (
    <DemoSection id="otpinput" title="OtpInput" source="OtpInput">
      <DemoGrid>
        <DemoState caption="Илгээсэн (энгийн)" stretch>
          <div className="hr-notice hr-notice--ok">
            <Icon icon={Check} />
            <span>Код [УТАС] руу илгээлээ.</span>
          </div>
          <OtpInput />
          <OtpResend seconds={DEMO_RESEND_SECONDS} onResend={() => {}} />
        </DemoState>
        <DemoState caption="Бөглөж буй" stretch>
          <OtpInput defaultValue="482" hint="SMS-ээр ирсэн 6 оронтой код" />
        </DemoState>
        <DemoState caption="Шалгаж байна" stretch>
          <OtpInput defaultValue="482913" readOnly />
          <Button size="lg" block loading loadingText="Шалгаж байна…">
            Нэвтрэх
          </Button>
        </DemoState>
        <DemoState caption="Буруу код" stretch>
          <OtpInput defaultValue="482910" error="Код буруу байна. 4 оролдлого үлдлээ." />
        </DemoState>
        <DemoState caption="Хугацаа дууссан" stretch>
          <OtpInput defaultValue="482913" error="Кодын хугацаа дууссан (5 минут)." />
          <Button variant="sec" block icon={RefreshCw}>
            Шинэ код авах
          </Button>
        </DemoState>
        <DemoState caption="Тоолуур дууссан" stretch>
          <OtpInput />
          <OtpResend seconds={0} onResend={() => {}} />
        </DemoState>
        <DemoState caption="Түр хаалт (идэвхгүй)" stretch>
          <div className="hr-notice hr-notice--bad">
            <Icon icon={CircleAlert} />
            <span>
              <b>Түр хаагдлаа.</b> 5 удаа буруу оруулсан тул 15 минутын дараа дахин оролдоно уу.
            </span>
          </div>
          <OtpInput disabled hint="Код ирэхгүй байна уу? [ХОЛБОО БАРИХ УТАС]" />
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
