import { Button } from "@/components/ui/Button";
import { JobCard, JobList, JobSaveButton, type JobCardProps } from "@/components/ui/JobCard";
import { DemoBlock, DemoSection, DemoState } from "../_kit/Demo";

/** Preview-ийн мөр бүрт ижил хэсэг. Мета нь preview-ийн текст (artboard-д «7 хоногт 5 өдөр»). */
const common: Omit<JobCardProps, "title" | "salary" | "dateLabel"> = {
  href: "#",
  company: { name: "[БАЙГУУЛЛАГЫН НЭР]", supporterSince: 2025, openJobs: 3 },
  meta: ["Баянзүрх дүүрэг", "7 хоног 5 өдөр", "Гадуур", "Бүтэн цагийн"],
  tags: ["Гүйцэтгэх ажилтан", "Жижиглэн буюу дүүрэг"],
  save: <JobSaveButton saved={false} />,
  applyAction: <Button variant="sec">Анкет илгээх</Button>,
};

/** design-system/components/JobCard/preview.html. Hover-ийг хулганаар шалгана (is-hover-ийг дуурайлгахгүй). */
export function JobCardDemo() {
  return (
    <DemoSection id="jobcard" title="JobCard, JobList" source="JobCard">
      <DemoBlock>
        <DemoState caption="Энгийн · hover · үзсэн" stretch>
          <JobList>
            <JobCard
              {...common}
              title="Худалдааны төлөөлөгч /жижиглэн/"
              urgent
              isNew
              salary={{ min: 2500000, max: 3500000, negotiable: false, period: "month" }}
              dateLabel="Өнөөдөр"
            />
            <JobCard
              {...common}
              title="Түгээлтийн жолооч"
              urgent
              salary={{ min: 1800000, negotiable: false, period: "month" }}
              dateLabel="2 хоногийн өмнө"
            />
            <JobCard
              {...common}
              title="Мерчиндайзер"
              viewed
              salary={{ negotiable: true, period: "month" }}
              dateLabel="2026.12.04"
            />
          </JobList>
        </DemoState>
      </DemoBlock>

      <DemoBlock>
        <DemoState caption="Анкет илгээсэн · хаагдсан" stretch>
          <JobList>
            <JobCard
              {...common}
              title="Нягтлан бодогч"
              state="applied"
              salary={{ max: 3000000, negotiable: false, period: "month" }}
              dateLabel="Өнөөдөр"
            />
            <JobCard
              {...common}
              title="Агуулахын нярав"
              state="closed"
              salary={{ min: 2500000, max: 3500000, negotiable: false, period: "month" }}
              dateLabel="Өнөөдөр"
            />
          </JobList>
        </DemoState>
      </DemoBlock>
    </DemoSection>
  );
}
