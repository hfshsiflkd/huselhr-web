import { render, screen } from "@testing-library/react";
import { Bookmark, Search } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/Button";
import { EmptyState } from ".";

describe("EmptyState", () => {
  it("дүрс, h3 гарчиг, тайлбар, үйлдлүүд", () => {
    const { container } = render(
      <EmptyState
        icon={Search}
        title="Таны шүүлтэд тохирох зар одоогоор алга"
        text="Шүүлтээ өөрчилж үзээрэй, эсвэл шинэ зар гармагц мэдэгдэл аваарай."
      >
        <Button variant="sec">Шүүлтүүр цэвэрлэх</Button>
      </EmptyState>,
    );
    const root = container.firstElementChild!;
    expect(root.className).toBe("hr-empty");
    expect(root).not.toHaveAttribute("role");
    expect(root.querySelector(".hr-empty__icon svg")).toHaveAttribute("aria-hidden", "true");
    expect(root.querySelector(".hr-empty__icon svg")).toHaveAttribute("width", "20");
    const heading = screen.getByRole("heading", { level: 3, name: "Таны шүүлтэд тохирох зар одоогоор алга" });
    expect(heading).toHaveClass("hr-empty__title");
    expect(screen.getByText(/Шүүлтээ өөрчилж үзээрэй/)).toHaveClass("hr-empty__text");
    expect(screen.getByRole("button", { name: "Шүүлтүүр цэвэрлэх" }).parentElement).toHaveClass("hr-empty__actions");
  });

  it("headingLevel, үйлдэлгүй үед actions байхгүй", () => {
    const { container } = render(<EmptyState icon={Bookmark} title="Хадгалсан зар алга" headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "Хадгалсан зар алга" })).toBeInTheDocument();
    expect(container.querySelector(".hr-empty__actions")).toBeNull();
    expect(container.querySelector(".hr-empty__text")).toBeNull();
  });
});
