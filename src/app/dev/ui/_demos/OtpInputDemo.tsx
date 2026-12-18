"use client";

import { Check, CircleAlert, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { OtpInput, OtpResend } from "@/components/ui/OtpInput";
import { authConfig } from "@/config/auth";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

/**
 * design-system/components/OtpInput/preview.html. Фокусыг Tab-аар шалгана.
 * Notice-ийг preview-ийн markup-аар (hr-notice) зурав.
 */
export function OtpInputDemo() {
  const { codeLength, ttlSeconds, maxAttempts, lockSeconds, resendSeconds } = authConfig.otp;

  return (
    <DemoSection id="otpinput" title="OtpInput" source="OtpInput">
      <DemoGrid>
        <DemoState caption="Илгээсэн (энгийн)" stretch>
          <div className="hr-notice hr-notice--ok">
            <Icon icon={Check} />
            <span>Код [УТАС] руу илгээлээ.</span>
          </div>
          <OtpInput />
          <OtpResend seconds={resendSeconds} onResend={() => {}} />
        </DemoState>
        <DemoState caption="Бөглөж буй" stretch>
          <OtpInput defaultValue="482" hint={`SMS-ээр ирсэн ${codeLength} оронтой код`} />
        </DemoState>
        <DemoState caption="Шалгаж байна" stretch>
          <OtpInput defaultValue="482913" readOnly />
          <Button size="lg" block loading loadingText="Шалгаж байна…">
            Нэвтрэх
          </Button>
        </DemoState>
        <DemoState caption="Буруу код" stretch>
          <OtpInput defaultValue="482910" error={`Код буруу байна. ${maxAttempts - 1} оролдлого үлдлээ.`} />
        </DemoState>
        <DemoState caption="Хугацаа дууссан" stretch>
          <OtpInput defaultValue="482913" error={`Кодын хугацаа дууссан (${ttlSeconds / 60} минут).`} />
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
              <b>Түр хаагдлаа.</b> {maxAttempts} удаа буруу оруулсан тул {lockSeconds / 60} минутын дараа дахин оролдоно уу.
            </span>
          </div>
          <OtpInput disabled hint="Код ирэхгүй байна уу? [ХОЛБОО БАРИХ УТАС]" />
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
