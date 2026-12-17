import { Button } from "@/components/ui/Button";
import { CandidateCard, type CandidateCardProps } from "@/components/ui/CandidateCard";
import { DemoBlock, DemoSection } from "../_kit/Demo";

const common: Omit<CandidateCardProps, "status"> = {
  name: "[ОВОГ НЭР]",
  meta: ["Худалдааны төлөөлөгч", "1–3 жил", "Баянзүрх дүүрэг", "Бүрэн анкет"],
  tags: ["Жолооны үнэмлэх B", "Яаралтай орно"],
  score: 82,
  action: (
    <Button variant="sec" size="sm">
      Анкет үзэх
    </Button>
  ),
};

/** design-system/components/CandidateCard/preview.html. Hover-ийг хулганаар шалгана. */
export function CandidateCardDemo() {
  return (
    <DemoSection id="candidatecard" title="CandidateCard" source="CandidateCard">
      <DemoBlock title="Мөр: шинэ (тод нэр) · hover · ярилцлагатай · сонгосон">
        <div className="hr-card">
          <CandidateCard {...common} status="new" />
          <CandidateCard {...common} status="seen" />
          <CandidateCard {...common} status="interview" interviewAt="2026.12.20 · 10:00" />
          <CandidateCard {...common} status="selected" />
        </div>
      </DemoBlock>
    </DemoSection>
  );
}
