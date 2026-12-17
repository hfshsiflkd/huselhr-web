import { CompanyCard, CompanyHead, FollowButton } from "@/components/ui/CompanyCard";
import { DemoBlock, DemoCardTitle, DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

const NAME = "[БАЙГУУЛЛАГЫН НЭР]";

/** design-system/components/CompanyCard/preview.html. Hover-ийг хулганаар шалгана. */
export function CompanyCardDemo() {
  return (
    <DemoSection id="companycard" title="CompanyCard, CompanyHead" source="CompanyCard">
      <DemoBlock>
        <DemoGrid>
          <DemoState caption="Хажуу баганын мөр: дагах · дагаж байна · hover + урт нэр (2 мөр)">
            <div className="hr-card">
              <DemoCardTitle>Онцлох ажил олгогч</DemoCardTitle>
              <CompanyCard
                variant="rail"
                name={NAME}
                href="#"
                openJobs={3}
                supporterSince={2025}
                action={<FollowButton following={false} />}
              />
              <CompanyCard
                variant="rail"
                name={NAME}
                href="#"
                openJobs={3}
                supporterSince={2025}
                action={<FollowButton following />}
              />
              <CompanyCard
                variant="rail"
                name="[БАЙГУУЛЛАГЫН УРТ НЭР: ХОЁР МӨРӨӨС ХЭТЭРВЭЛ ГУРАВ ДАХЬ МӨР НЬ ЦЭГЭЭР ТАСАРНА]"
                href="#"
                openJobs={3}
                supporterSince={2025}
                action={<FollowButton following={false} />}
              />
            </div>
          </DemoState>
        </DemoGrid>
      </DemoBlock>

      <DemoBlock>
        <DemoState caption="Байгууллагын хуудасны толгой" stretch>
          <div className="hr-card hr-card--pad">
            <CompanyHead
              name={NAME}
              meta={["[ҮЙЛ АЖИЛЛАГААНЫ ЧИГЛЭЛ]", "Улаанбаатар"]}
              supporterSince={2025}
              openJobs={3}
              action={<FollowButton following={false} size="md" withIcon />}
            />
          </div>
        </DemoState>
      </DemoBlock>
    </DemoSection>
  );
}
