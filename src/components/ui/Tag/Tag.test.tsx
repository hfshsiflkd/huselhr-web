import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Award } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Chip, Tag } from ".";

describe("Tag", () => {
  it("анхдагч md, өнгөгүй", () => {
    render(<Tag>Гүйцэтгэх ажилтан</Tag>);
    const tag = screen.getByText("Гүйцэтгэх ажилтан");
    expect(tag).toHaveClass("hr-tag");
    expect(tag.className).toBe("hr-tag");
  });

  it("tone, size, icon", () => {
    render(
      <>
        <Tag tone="urgent" size="sm">
          Яаралтай
        </Tag>
        <Tag tone="supporter" icon={Award}>
          Дэмжигч · 2025 оноос
        </Tag>
      </>,
    );
    expect(screen.getByText("Яаралтай")).toHaveClass("hr-tag--sm", "hr-tag--urgent");
    const supporter = screen.getByText("Дэмжигч · 2025 оноос");
    expect(supporter).toHaveClass("hr-tag--supporter");
    expect(supporter.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("товч биш", () => {
    render(<Tag tone="new">Шинэ</Tag>);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("Chip", () => {
  it("хасах товч нэртэй, дарахад onRemove", async () => {
    const onRemove = vi.fn();
    render(
      <Chip removeLabel="Баянзүрх дүүрэг шүүлтүүрийг хасах" onRemove={onRemove}>
        Баянзүрх дүүрэг
      </Chip>,
    );
    expect(screen.getByText("Баянзүрх дүүрэг")).toHaveClass("hr-chip");
    const remove = screen.getByRole("button", { name: "Баянзүрх дүүрэг шүүлтүүрийг хасах" });
    expect(remove).toHaveClass("hr-chip__remove");
    await userEvent.click(remove);
    expect(onRemove).toHaveBeenCalledOnce();
  });
});
