import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { CircleX, Ellipsis } from "lucide-react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Menu } from "@/components/ui/Menu";
import { ConfirmDialog, type ConfirmDialogProps } from ".";

beforeAll(() => {
  // jsdom-д байхгүй, Radix Popper (Menu) ашигладаг.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const DESCRIPTION = "[БАЙГУУЛЛАГЫН НЭР]-ийн ярилцлагын санал хаагдана. Энэ үйлдлийг буцаах боломжгүй.";

function Decline(props: Partial<ConfirmDialogProps>) {
  return (
    <ConfirmDialog
      trigger={<Button variant="danger">Саналаас татгалзах</Button>}
      title="Саналаас татгалзах уу?"
      description={DESCRIPTION}
      confirmLabel="Татгалзах"
      onConfirm={() => {}}
      {...props}
    />
  );
}

async function open() {
  const trigger = screen.getByRole("button", { name: "Саналаас татгалзах" });
  await userEvent.click(trigger);
  return { trigger, dialog: screen.getByRole("alertdialog", { name: "Саналаас татгалзах уу?" }) };
}

describe("ConfirmDialog", () => {
  it("role=alertdialog, гарчиг ба тайлбар hr-dialog__body дотор, толгой ба «Хаах» товчгүй", async () => {
    render(<Decline />);
    const { dialog } = await open();
    expect(dialog).toHaveClass("hr-dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription(DESCRIPTION);
    expect(dialog.parentElement).toHaveClass("hr-overlay");
    expect(Array.from(dialog.children).map((el) => el.className)).toEqual(["hr-dialog__body", "hr-dialog__foot"]);
    const heading = within(dialog).getByRole("heading", { level: 2, name: "Саналаас татгалзах уу?" });
    expect(heading).toHaveClass("hr-dialog__title");
    expect(within(dialog).queryByRole("button", { name: "Хаах" })).toBeNull();
  });

  it("«Болих» (sec) зүүн талд, баталгаажуулах товч danger; нээхэд фокус «Болих» дээр", async () => {
    render(<Decline />);
    const { dialog } = await open();
    const buttons = within(dialog).getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Болих", "Татгалзах"]);
    expect(buttons[0]).toHaveClass("hr-btn--sec");
    expect(buttons[1]).toHaveClass("hr-btn--danger");
    expect(buttons[0]).toHaveFocus();
  });

  it("tone=pri", async () => {
    render(<Decline tone="pri" confirmLabel="Нийтлэх" />);
    const { dialog } = await open();
    expect(within(dialog).getByRole("button", { name: "Нийтлэх" })).toHaveClass("hr-btn--pri");
  });

  it("«Болих» цуцална: onConfirm дуудахгүй, фокус нээсэн товч руу буцна", async () => {
    const onConfirm = vi.fn();
    render(<Decline onConfirm={onConfirm} />);
    const { trigger } = await open();
    await userEvent.click(screen.getByRole("button", { name: "Болих" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
  });

  it("Esc цуцална: onConfirm дуудахгүй, фокус нээсэн товч руу буцна", async () => {
    const onConfirm = vi.fn();
    render(<Decline onConfirm={onConfirm} />);
    const { trigger } = await open();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
  });

  it("бүрхүүл дээр дарахад хаагдахгүй", async () => {
    render(<Decline />);
    const { dialog } = await open();
    await userEvent.click(dialog.parentElement as HTMLElement);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("баталгаажуулахад onConfirm дуудагдаж, цонх хаагдана", async () => {
    const onConfirm = vi.fn();
    render(<Decline onConfirm={onConfirm} />);
    const { trigger } = await open();
    await userEvent.click(screen.getByRole("button", { name: "Татгалзах" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("Promise дуустал товч aria-busy («Хааж байна…»), дахин дарахад дуудахгүй, дараа нь хаагдана", async () => {
    let resolve: () => void = () => {};
    const onConfirm = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<Decline onConfirm={onConfirm} confirmingLabel="Хааж байна…" />);
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Татгалзах" }));
    const busy = screen.getByRole("button", { name: "Хааж байна…" });
    expect(busy).toHaveAttribute("aria-busy", "true");
    await userEvent.click(busy);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await act(async () => resolve());
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("false буцаавал нээлттэй үлдэж, алдааг role=alert-аар харуулна", async () => {
    function WithError() {
      const [error, setError] = useState<string>();
      return (
        <Decline
          error={error}
          onConfirm={async () => {
            setError("Хааж чадсангүй. Дахин оролдоно уу.");
            return false;
          }}
        />
      );
    }
    render(<WithError />);
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Татгалзах" }));
    const dialog = screen.getByRole("alertdialog");
    const alert = within(dialog).getByRole("alert");
    expect(alert).toHaveClass("hr-error-text");
    expect(alert).toHaveTextContent("Хааж чадсангүй. Дахин оролдоно уу.");
    expect(within(dialog).getByRole("button", { name: "Татгалзах" })).not.toHaveAttribute("aria-busy");
  });

  it("confirming prop: гаднаас ачааллын төлөв", async () => {
    render(<Decline open confirming onOpenChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Илгээж байна…" })).toHaveAttribute("aria-busy", "true");
  });

  it("Menu-ийн мөрөөс нээгээд цуцлахад фокус Menu-ийн товч руу буцна (returnFocusRef)", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    function AdActions() {
      const [confirmOpen, setConfirmOpen] = useState(false);
      const menuTriggerRef = useRef<HTMLButtonElement>(null);
      return (
        <>
          <Menu.Root>
            <Menu.Trigger asChild>
              <IconButton ref={menuTriggerRef} icon={Ellipsis} label="Зарын үйлдэл" />
            </Menu.Trigger>
            <Menu.Content label="Зарын үйлдэл">
              <Menu.Item icon={CircleX} tone="danger" onSelect={() => setConfirmOpen(true)}>
                Хаах (ажилтнаа авсан)
              </Menu.Item>
            </Menu.Content>
          </Menu.Root>
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            returnFocusRef={menuTriggerRef}
            title="Зарыг хаах уу?"
            description="«Худалдааны төлөөлөгч» зар ажил горилогчдод харагдахгүй болно."
            confirmLabel="Хаах"
            onConfirm={onConfirm}
          />
        </>
      );
    }
    render(<AdActions />);
    const menuTrigger = screen.getByRole("button", { name: "Зарын үйлдэл" });
    menuTrigger.focus();
    await user.keyboard("{Enter}");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("alertdialog", { name: "Зарыг хаах уу?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Болих" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(menuTrigger).toHaveFocus();
  });
});
