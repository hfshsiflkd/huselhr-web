import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Textarea } from ".";

describe("Textarea", () => {
  it("харагдах шошготой, hint-ээр тайлбарлагдана", () => {
    render(
      <Textarea label="Гүйцэтгэх үүрэг" placeholder="Мөр бүрт нэг үүрэг" hint="Мөр бүр жагсаалтын нэг зүйл болно." />,
    );
    const textarea = screen.getByRole("textbox", { name: "Гүйцэтгэх үүрэг" });
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveClass("hr-textarea");
    expect(textarea).toHaveAccessibleDescription("Мөр бүр жагсаалтын нэг зүйл болно.");
    expect(textarea.closest("label")).toHaveClass("hr-field");
  });

  it("алдаа: aria-invalid, алдааны текст тайлбар болно", () => {
    render(<Textarea label="Гүйцэтгэх үүрэг" error="Гүйцэтгэх үүргийг бичнэ үү." required />);
    const textarea = screen.getByRole("textbox", { name: "Гүйцэтгэх үүрэг" });
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(textarea).toBeRequired();
    expect(textarea).toHaveAccessibleDescription("Гүйцэтгэх үүргийг бичнэ үү.");
  });

  it("optional → «(заавал биш)», disabled", () => {
    render(<Textarea label="Нэмэлт тайлбар" optional disabled />);
    const textarea = screen.getByRole("textbox", { name: "Нэмэлт тайлбар (заавал биш)" });
    expect(textarea).toBeDisabled();
  });

  it("maxLength: hint-д «N / max» тоолуур бичихэд шинэчлэгдэнэ", async () => {
    const onChange = vi.fn();
    render(<Textarea label="Тайлбар" hint="Товч бичнэ үү." maxLength={500} onChange={onChange} />);
    const textarea = screen.getByRole("textbox", { name: "Тайлбар" });
    expect(textarea).toHaveAttribute("maxlength", "500");
    expect(textarea).toHaveAccessibleDescription("Товч бичнэ үү. · 0 / 500");
    await userEvent.type(textarea, "Сайн");
    expect(textarea).toHaveAccessibleDescription("Товч бичнэ үү. · 4 / 500");
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it("controlled value-ийн уртыг тоолно", () => {
    render(<Textarea label="Тайлбар" maxLength={200} value="Утсаар ярьсан." onChange={() => {}} />);
    expect(screen.getByRole("textbox", { name: "Тайлбар" })).toHaveAccessibleDescription("14 / 200");
  });

  it("saveStatus: «Хадгалж байна…» spinner-тэй, дараа нь «Хадгалагдлаа»", () => {
    const { rerender } = render(<Textarea label="Миний тэмдэглэл" defaultValue="Утсаар ярьсан." saveStatus="saving" />);
    const textarea = screen.getByRole("textbox", { name: "Миний тэмдэглэл" });
    expect(textarea).toHaveAccessibleDescription("Хадгалж байна…");
    const status = screen.getByText("Хадгалж байна…");
    expect(status).toHaveClass("hr-x-hint-busy");
    expect(status.querySelector(".hr-spinner")).not.toBeNull();
    rerender(<Textarea label="Миний тэмдэглэл" defaultValue="Утсаар ярьсан." saveStatus="saved" />);
    expect(textarea).toHaveAccessibleDescription("Хадгалагдлаа");
  });
});
