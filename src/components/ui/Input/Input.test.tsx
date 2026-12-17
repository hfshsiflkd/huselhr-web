import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from ".";

describe("Input", () => {
  it("харагдах шошготой, hint-ээр тайлбарлагдана", () => {
    render(<Input label="Утасны дугаар" hint="8 оронтой дугаар" type="tel" inputMode="numeric" />);
    const input = screen.getByRole("textbox", { name: "Утасны дугаар" });
    expect(input).toHaveClass("hr-input");
    expect(input).toHaveAccessibleDescription("8 оронтой дугаар");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input.closest("label")).toHaveClass("hr-field");
  });

  it("алдаа: aria-invalid, алдааны текст тайлбар болно, hint нуугдана", () => {
    render(<Input label="Утасны дугаар" hint="8 оронтой дугаар" error="Утасны дугаар 8 оронтой байна." />);
    const input = screen.getByRole("textbox", { name: "Утасны дугаар" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Утасны дугаар 8 оронтой байна.");
    expect(screen.queryByText("8 оронтой дугаар")).toBeNull();
    expect(screen.getByText("Утасны дугаар 8 оронтой байна.")).toHaveClass("hr-error-text");
  });

  it("optional → «(заавал биш)», required → required шинж", () => {
    render(
      <>
        <Input label="Имэйл" optional type="email" />
        <Input label="Овог нэр" required />
      </>,
    );
    expect(screen.getByText("(заавал биш)")).toHaveClass("hr-opt");
    expect(screen.getByRole("textbox", { name: "Имэйл (заавал биш)" })).not.toBeRequired();
    expect(screen.getByRole("textbox", { name: "Овог нэр" })).toBeRequired();
  });

  it("busy үед spinner харагдана", () => {
    render(<Input label="Регистрийн дугаар" busy hint="Бүртгэлээс шалгаж байна…" />);
    const input = screen.getByRole("textbox", { name: "Регистрийн дугаар" });
    expect(input.parentElement).toHaveClass("hr-x-control");
    expect(input.parentElement?.querySelector(".hr-spinner")).not.toBeNull();
  });
});
