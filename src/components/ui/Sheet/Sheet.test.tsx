import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sheet } from ".";

function Help({ withDescription = true }: { withDescription?: boolean }) {
  return (
    <Sheet.Root>
      <Sheet.Trigger asChild>
        <Button variant="sec">Тусламж</Button>
      </Sheet.Trigger>
      <Sheet.Content title="Тусламж, санал хүсэлт">
        <Sheet.Body>
          {withDescription && <Sheet.Description>Асуулт, санал хүсэлт, гомдлоо бичнэ үү.</Sheet.Description>}
          <Input label="Утас" placeholder="8 оронтой" />
        </Sheet.Body>
        <Sheet.Footer>
          <Button block>Илгээх</Button>
        </Sheet.Footer>
      </Sheet.Content>
    </Sheet.Root>
  );
}

describe("Sheet", () => {
  it("hr-overlay--side → hr-sheet (role=dialog), гарчгаар нэрлэгдэж, толгой/бие/доод хэсэгтэй", async () => {
    render(<Help />);
    await userEvent.click(screen.getByRole("button", { name: "Тусламж" }));
    const sheet = screen.getByRole("dialog", { name: "Тусламж, санал хүсэлт" });
    expect(sheet).toHaveClass("hr-sheet");
    expect(sheet).toHaveAttribute("aria-modal", "true");
    expect(sheet).toHaveAccessibleDescription("Асуулт, санал хүсэлт, гомдлоо бичнэ үү.");
    expect(sheet.parentElement).toHaveClass("hr-overlay", "hr-overlay--side");
    expect(Array.from(sheet.children).map((el) => el.className)).toEqual([
      "hr-dialog__head",
      "hr-sheet__body",
      "hr-dialog__foot",
    ]);
    expect(screen.getByRole("heading", { level: 2, name: "Тусламж, санал хүсэлт" })).toHaveClass("hr-dialog__title");
    expect(screen.getByRole("button", { name: "Хаах" })).toHaveClass("hr-iconbtn");
  });

  it("нээхэд фокус дотор орж, Tab дотроо эргэлдэнэ", async () => {
    const user = userEvent.setup();
    render(<Help />);
    await user.click(screen.getByRole("button", { name: "Тусламж" }));
    const sheet = screen.getByRole("dialog");
    expect(sheet).toContainElement(document.activeElement as HTMLElement);
    for (let i = 0; i < 5; i += 1) {
      await user.tab();
      expect(sheet).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it("Esc дарахад хаагдаж, фокус нээсэн товч руу буцна", async () => {
    render(<Help />);
    const trigger = screen.getByRole("button", { name: "Тусламж" });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("«Хаах» дарахад хаагдаж, фокус буцна", async () => {
    render(<Help />);
    const trigger = screen.getByRole("button", { name: "Тусламж" });
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("button", { name: "Хаах" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("тайлбаргүй үед aria-describedby байхгүй, анхааруулга гарахгүй", async () => {
    const warn = vi.spyOn(console, "warn");
    render(<Help withDescription={false} />);
    await userEvent.click(screen.getByRole("button", { name: "Тусламж" }));
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
    expect(warn).not.toHaveBeenCalled();
  });
});
