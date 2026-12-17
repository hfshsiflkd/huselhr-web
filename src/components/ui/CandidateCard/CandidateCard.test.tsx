import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/Button";
import { CandidateCard, type CandidateCardProps } from ".";

const base: CandidateCardProps = {
  name: "[ОВОГ НЭР]",
  meta: ["Худалдааны төлөөлөгч", "1–3 жил", "Баянзүрх дүүрэг", "Бүрэн анкет"],
  tags: ["Жолооны үнэмлэх B", "Яаралтай орно"],
  score: 82,
};

function renderCard(props: Partial<CandidateCardProps> = {}) {
  const utils = render(
    <CandidateCard {...base} action={<Button variant="sec" size="sm">Анкет үзэх</Button>} {...props} />,
  );
  return { ...utils, row: utils.container.firstElementChild as HTMLElement };
}

describe("CandidateCard", () => {
  it("бүтэц: аватар (товчлол, aria-hidden), нэр, мета, таг, оноо, үйлдэл", () => {
    const { row } = renderCard({ status: "seen" });
    expect(row.className).toBe("hr-cand");

    const avatar = row.querySelector(".hr-avatar");
    expect(avatar).toHaveAttribute("aria-hidden", "true");
    expect(avatar).toHaveTextContent("ОН");

    const name = row.querySelector(".hr-cand__name") as HTMLElement;
    expect(name).toHaveTextContent("[ОВОГ НЭР]");
    expect(within(name).getByText("Үзсэн")).toHaveClass("hr-tag", "hr-status");

    expect(row.querySelector(".hr-cand__meta")).toHaveTextContent(
      "Худалдааны төлөөлөгч · 1–3 жил · Баянзүрх дүүрэг · Бүрэн анкет",
    );
    const tags = row.querySelector(".hr-cand__tags") as HTMLElement;
    expect(within(tags).getByText("Жолооны үнэмлэх B")).toHaveClass("hr-tag");

    const score = row.querySelector(".hr-cand__score") as HTMLElement;
    expect(score.querySelector("b")).toHaveTextContent("82");
    expect(within(score).getByText("Тохирлын оноо")).toBeInTheDocument();

    const btn = screen.getByRole("button", { name: "Анкет үзэх" });
    expect(btn).toHaveClass("hr-btn", "hr-btn--sec", "hr-btn--sm");
    expect(btn.parentElement).toBe(row);
  });

  it("шинэ: is-new + «Шинэ» StatusBadge", () => {
    const { row } = renderCard({ status: "new" });
    expect(row).toHaveClass("hr-cand", "is-new");
    expect(screen.getByText("Шинэ")).toHaveClass("hr-tag--new", "hr-status");
  });

  it("ярилцлага: «Ярилцлага» + огноо цагийн outline таг (calendar дүрс aria-hidden)", () => {
    renderCard({ status: "interview", interviewAt: "2026.12.20 · 10:00" });
    expect(screen.getByText("Ярилцлага")).toHaveClass("hr-tag--warn");
    const when = screen.getByText("2026.12.20 · 10:00");
    expect(when).toHaveClass("hr-tag", "hr-tag--outline");
    expect(when).not.toHaveClass("hr-status");
    expect(when.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("сонгосон, татгалзсан: ажил олгогчийн текст", () => {
    renderCard({ status: "selected" });
    expect(screen.getByText("Сонгосон")).toHaveClass("hr-tag--ok");
  });

  it("Горилогчийн сан: төлөвгүй, мэргэжлийн товчлол", () => {
    const { row } = renderCard({ name: "Худалдааны төлөөлөгч, Супервайзер", status: undefined });
    expect(row.querySelector(".hr-avatar")).toHaveTextContent("ХТ");
    expect(row.querySelector(".hr-status")).toBeNull();
    expect(row).not.toHaveClass("is-new");
  });

  it("initials-ийг өгч болно; оноо, таг байхгүй бол харуулахгүй", () => {
    const { row } = renderCard({ initials: "ОН", score: undefined, tags: [] });
    expect(row.querySelector(".hr-avatar")).toHaveTextContent("ОН");
    expect(row.querySelector(".hr-cand__score")).toBeNull();
    expect(row.querySelector(".hr-cand__tags")).toBeNull();
  });
});
