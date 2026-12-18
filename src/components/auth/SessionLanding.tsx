import { CircleCheck } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { SystemPage } from "@/components/layout/SystemPage";

/** Самбарын нүүрийг 5–7-р үе шатанд хэрэгжүүлэх хүртэлх нэвтрэлтийн төлөв. */
export function SessionLanding() {
  return (
    <SystemPage>
      <EmptyState icon={CircleCheck} title="Амжилттай нэвтэрлээ" headingLevel={1}>
        <ButtonLink href="/">Ажлын зар хайх</ButtonLink>
      </EmptyState>
    </SystemPage>
  );
}
