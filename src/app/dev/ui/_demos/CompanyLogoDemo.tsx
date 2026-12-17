import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DemoBlock, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

const NAME = "[БАЙГУУЛЛАГЫН НЭР]";

/** design-system/components/CompanyLogo/preview.html */
export function CompanyLogoDemo() {
  return (
    <DemoSection id="companylogo" title="CompanyLogo" source="CompanyLogo">
      <DemoRow alignStart>
        <DemoState caption="40px · товчлол">
          <CompanyLogo name={NAME} size={40} />
        </DemoState>
        <DemoState caption="48px · товчлол">
          <CompanyLogo name={NAME} />
        </DemoState>
        <DemoState caption="64px · товчлол">
          <CompanyLogo name={NAME} size={64} />
        </DemoState>
        <DemoState caption="64px · лого зураг">
          <CompanyLogo name="ХҮСЭЛ HR" src="/brand/logo-huselhr.png" size={64} />
        </DemoState>
      </DemoRow>

      <DemoBlock title="Товчлол гаргах дүрэм">
        <DemoRow alignStart>
          <DemoState caption="«[ЭХНИЙ ҮГ] [ХОЁР ДАХЬ ҮГ] ХХК»">
            <div className="small">
              <b>2 үсэг</b> — эхний 2 үгийн эхний үсэг; «ХХК/ХК/ТӨК/ББСБ»-г тооцохгүй
            </div>
          </DemoState>
          <DemoState caption="«[ГАНЦ ҮГ] ХХК»">
            <div className="small">
              <b>2 үсэг</b> — ганц үг бол түүний эхний 2 үсэг
            </div>
          </DemoState>
          <DemoState caption={NAME}>
            <div className="small">
              <b>БН</b> — нэр тодорхойгүй орлуулагчийн товчлол
            </div>
          </DemoState>
        </DemoRow>
      </DemoBlock>
    </DemoSection>
  );
}
