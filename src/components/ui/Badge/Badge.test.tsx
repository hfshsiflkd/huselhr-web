import { render, screen } from "@testing-library/react";
import { Bell } from "lucide-react";
import { describe, expect, it } from "vitest";
import { IconButton } from "@/components/ui/IconButton";
import { Badge, formatBadgeCount } from ".";

describe("Badge", () => {
  it("tone-оор өнгө сонгоно", () => {
    render(
      <>
        <Badge count={3} tone="unread" />
        <Badge count={12} />
      </>,
    );
    expect(screen.getByText("3")).toHaveClass("hr-badge", "hr-badge--unread");
    expect(screen.getByText("12")).toHaveClass("hr-badge", "hr-badge--count");
  });

  it("99-өөс их бол «99+»", () => {
    expect(formatBadgeCount(99)).toBe("99");
    expect(formatBadgeCount(120)).toBe("99+");
  });

  it("IconButton дээр aria-hidden, тоо товчны нэрэнд", () => {
    render(<IconButton icon={Bell} label="Мэдэгдэл, 2 уншаагүй" badge={{ count: 2, tone: "unread" }} />);
    const btn = screen.getByRole("button", { name: "Мэдэгдэл, 2 уншаагүй" });
    const badge = btn.querySelector(".hr-badge");
    expect(badge).toHaveClass("hr-badge--on-icon", "hr-badge--unread");
    expect(badge).toHaveAttribute("aria-hidden", "true");
  });
});
