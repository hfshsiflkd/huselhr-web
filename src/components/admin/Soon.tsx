import { Clock } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

/** 7-р үе шатны B PR хүртэлх хэсэг. */
export function Soon({ title }: { title: string }) {
  return (
    <section className="hr-card">
      <EmptyState headingLevel={1} icon={Clock} title={title} text="Энэ хэсэг дараагийн шинэчлэлтээр нээгдэнэ.">
        <ButtonLink href="/admin">Өнөөдрийн ажил</ButtonLink>
      </EmptyState>
    </section>
  );
}
