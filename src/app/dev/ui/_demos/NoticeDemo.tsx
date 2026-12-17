import { Notice } from "@/components/ui/Notice";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

/** design-system/components/Notice/preview.html. Байнгын мэдэгдэл, live region биш. */
export function NoticeDemo() {
  return (
    <DemoSection id="notice" title="Notice" source="Notice">
      <DemoGrid wide>
        <DemoState caption="Анхааруулга (анхдагч)" stretch>
          <Notice title="Ажил горилогчоос төлбөр авахгүй">
            Ажилд орохын тулд танаас хэн ч сургалт, хувцас, бүртгэл зэрэг ямар ч нэрээр төлбөр шаардах ёсгүй.
          </Notice>
        </DemoState>
        <DemoState caption="Мэдээлэл" stretch>
          <Notice tone="info" title="Таны бүртгэл: Товч бүртгэл">
            Бүрэн анкет бөглөвөл ажил олгогч танд илүү хурдан хүрнэ.
          </Notice>
        </DemoState>
        <DemoState caption="Амжилт" stretch>
          <Notice tone="ok" title="Захиалгыг хүлээн авлаа">
            Зуучлалын ажилтан шалгасны дараа зар нийтлэгдэнэ.
          </Notice>
        </DemoState>
        <DemoState caption="Алдаа" stretch>
          <Notice tone="bad" title="Зар буцаагдсан">
            Шалтгаан: [БУЦААСАН ШАЛТГААН]. Засаад дахин илгээнэ үү.
          </Notice>
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
