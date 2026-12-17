import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Check, Upload } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Button, ButtonDone, ButtonLink } from ".";

describe("Button", () => {
  it("анхдагчаар pri, md, type=button", () => {
    render(<Button>Хадгалах</Button>);
    const btn = screen.getByRole("button", { name: "Хадгалах" });
    expect(btn).toHaveClass("hr-btn", "hr-btn--pri");
    expect(btn).not.toHaveClass("hr-btn--sm", "hr-btn--lg");
    expect(btn).toHaveAttribute("type", "button");
  });

  it("variant, size, block-ийг bundle.css-ийн классаар өгнө", () => {
    render(
      <Button variant="cta" size="lg" block>
        Анкет илгээх
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Анкет илгээх" })).toHaveClass(
      "hr-btn--cta",
      "hr-btn--lg",
      "hr-btn--block",
    );
  });

  it("дүрс aria-hidden, нэрэнд орохгүй", () => {
    render(
      <Button variant="sec" icon={Upload}>
        Файл хавсаргах
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Файл хавсаргах" });
    expect(btn.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("loading: aria-busy, «Илгээж байна…», дарахад onClick дуудахгүй", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Хадгалах
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Илгээж байна…" });
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toBeEnabled();
    expect(btn.querySelector(".hr-spinner")).not.toBeNull();
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("pressed → aria-pressed", () => {
    render(
      <Button variant="sec" size="sm" pressed>
        Дагаж байна
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Дагаж байна" })).toHaveAttribute("aria-pressed", "true");
  });

  it("disabled үед onClick дуудахгүй", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Хадгалах
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Хадгалах" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("ButtonLink", () => {
  it("холбоосыг hr-btn классаар харуулна", () => {
    render(
      <ButtonLink href="/employer/post" variant="pri">
        Зар оруулах
      </ButtonLink>,
    );
    const link = screen.getByRole("link", { name: "Зар оруулах" });
    expect(link).toHaveClass("hr-btn", "hr-btn--pri");
    expect(link).toHaveAttribute("href", "/employer/post");
  });
});

describe("ButtonDone", () => {
  it("товч биш, hr-btn--done", () => {
    render(<ButtonDone icon={Check}>Илгээсэн</ButtonDone>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Илгээсэн")).toHaveClass("hr-btn--done");
  });
});
