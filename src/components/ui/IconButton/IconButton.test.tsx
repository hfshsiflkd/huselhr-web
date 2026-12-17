import { render, screen } from "@testing-library/react";
import { Bookmark } from "lucide-react";
import { describe, expect, it } from "vitest";
import { IconButton } from ".";

describe("IconButton", () => {
  it("aria-label-аар нэрлэгдэнэ, дүрс aria-hidden", () => {
    render(<IconButton icon={Bookmark} label="Зар хадгалах" />);
    const btn = screen.getByRole("button", { name: "Зар хадгалах" });
    expect(btn).toHaveClass("hr-iconbtn");
    expect(btn).toHaveAttribute("type", "button");
    expect(btn.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("pressed → aria-pressed=true", () => {
    render(<IconButton icon={Bookmark} label="Хадгалсан" pressed />);
    expect(screen.getByRole("button", { name: "Хадгалсан" })).toHaveAttribute("aria-pressed", "true");
  });
});
