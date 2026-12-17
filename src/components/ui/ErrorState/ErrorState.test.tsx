import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { ErrorState } from ".";

describe("ErrorState", () => {
  it("section: hr-empty--error, sec «Дахин оролдох», дарахад onRetry", async () => {
    const onRetry = vi.fn();
    const { container } = render(
      <ErrorState
        title="Зар ачаалж чадсангүй"
        text="Интернэт холболтоо шалгаад дахин оролдоно уу."
        onRetry={onRetry}
      />,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveClass("hr-empty", "hr-empty--error");
    expect(root).not.toHaveAttribute("role");
    expect(root.querySelector(".hr-empty__icon svg")).toHaveClass("lucide-circle-alert");
    expect(screen.getByRole("heading", { level: 3, name: "Зар ачаалж чадсангүй" })).toHaveClass("hr-empty__title");
    const retry = screen.getByRole("button", { name: "Дахин оролдох" });
    expect(retry).toHaveClass("hr-btn--sec");
    expect(retry.querySelector("svg")).toHaveClass("lucide-refresh-cw");
    await userEvent.click(retry);
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("alert: role=alert", () => {
    render(<ErrorState title="Зар ачаалж чадсангүй" alert />);
    expect(screen.getByRole("alert")).toHaveClass("hr-empty--error");
  });

  it("page: pri «Дахин оролдох» + нэмэлт үйлдэл", () => {
    render(
      <ErrorState
        level="page"
        headingLevel={1}
        title="Систем түр саатлаа"
        text="Бид засаж байна. Хэдэн минутын дараа дахин оролдоно уу. Яаралтай бол [ХОЛБОО БАРИХ УТАС]."
        onRetry={() => {}}
      >
        <Button variant="sec">Нүүр хуудас</Button>
      </ErrorState>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Систем түр саатлаа" })).toBeInTheDocument();
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Дахин оролдох", "Нүүр хуудас"]);
    expect(buttons[0]).toHaveClass("hr-btn--pri");
  });

  it("үйлдэлгүй үед actions байхгүй", () => {
    const { container } = render(<ErrorState title="Зар ачаалж чадсангүй" />);
    expect(container.querySelector(".hr-empty__actions")).toBeNull();
  });
});
