import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { Dialog } from ".";

function Example({ withDescription = true }: { withDescription?: boolean }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="cta">Анкет илгээх</Button>
      </Dialog.Trigger>
      <Dialog.Content title="Анкет илгээх">
        <Dialog.Body>
          {withDescription && <Dialog.Description>Борлуулалтын менежер · [БАЙГУУЛЛАГЫН НЭР]</Dialog.Description>}
          <span>Анкетаа хавсаргах</span>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button variant="sec">Болих</Button>
          </Dialog.Close>
          <Button variant="cta">Илгээх</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}

describe("Dialog", () => {
  it("нээхэд role=dialog, гарчгаар нэрлэгдэж, тайлбартай", async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole("button", { name: "Анкет илгээх" }));
    const dialog = screen.getByRole("dialog", { name: "Анкет илгээх" });
    expect(dialog).toHaveClass("hr-dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Борлуулалтын менежер · [БАЙГУУЛЛАГЫН НЭР]");
    expect(dialog.parentElement).toHaveClass("hr-overlay");
    expect(screen.getByRole("button", { name: "Хаах" })).toHaveClass("hr-iconbtn");
  });

  it("Esc дарахад хаагдаж, фокус нээсэн товч руу буцна", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Анкет илгээх" });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("«Болих» дарахад хаагдана", async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole("button", { name: "Анкет илгээх" }));
    await userEvent.click(screen.getByRole("button", { name: "Болих" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("тайлбаргүй үед aria-describedby байхгүй, анхааруулга гарахгүй", async () => {
    const warn = vi.spyOn(console, "warn");
    render(<Example withDescription={false} />);
    await userEvent.click(screen.getByRole("button", { name: "Анкет илгээх" }));
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
    expect(warn).not.toHaveBeenCalled();
  });
});
