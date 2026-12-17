import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CircleX, Copy, Ellipsis, LogOut, Pause, Pencil, Play, User } from "lucide-react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { IconButton } from "@/components/ui/IconButton";
import { Menu } from ".";

beforeAll(() => {
  // jsdom-д байхгүй, Radix Popper (useSize) ашигладаг.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

function AdMenu({ onEdit = () => {}, onClose = () => {} }: { onEdit?: () => void; onClose?: () => void }) {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <IconButton icon={Ellipsis} label="Зарын үйлдэл" />
      </Menu.Trigger>
      <Menu.Content label="Зарын үйлдэл">
        <Menu.Item icon={Pencil} onSelect={onEdit}>
          Засах
        </Menu.Item>
        <Menu.Item icon={Copy}>Хуулбарлах</Menu.Item>
        <Menu.Item icon={Pause}>Түр зогсоох</Menu.Item>
        <Menu.Item icon={Play} disabled>
          Дахин нийтлэх
        </Menu.Item>
        <Menu.Separator />
        <Menu.Item icon={CircleX} tone="danger" onSelect={onClose}>
          Хаах (ажилтнаа авсан)
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
}

describe("Menu", () => {
  it("нээх товч aria-haspopup=menu, aria-expanded-ийг сольно", async () => {
    render(<AdMenu />);
    const trigger = screen.getByRole("button", { name: "Зарын үйлдэл" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("hr-popover (role=menu) → hr-menu → hr-menu__item (role=menuitem)", async () => {
    render(<AdMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Зарын үйлдэл" }));
    const menu = screen.getByRole("menu", { name: "Зарын үйлдэл" });
    expect(menu).toHaveClass("hr-popover");
    expect(menu.firstElementChild).toHaveClass("hr-menu");

    const items = screen.getAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Засах",
      "Хуулбарлах",
      "Түр зогсоох",
      "Дахин нийтлэх",
      "Хаах (ажилтнаа авсан)",
    ]);
    const edit = screen.getByRole("menuitem", { name: "Засах" });
    expect(edit.tagName).toBe("BUTTON");
    expect(edit).toHaveClass("hr-menu__item");
    expect(edit.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("menuitem", { name: "Хаах (ажилтнаа авсан)" })).toHaveClass(
      "hr-menu__item",
      "hr-menu__item--danger",
    );
    expect(screen.getByRole("menuitem", { name: "Дахин нийтлэх" })).toBeDisabled();
    expect(screen.getByRole("separator")).toHaveClass("hr-menu__sep");
  });

  it("гараар нээхэд эхний мөр фокус авна; ↑↓ Home End, идэвхгүй мөрийг алгасна", async () => {
    const user = userEvent.setup();
    render(<AdMenu />);
    screen.getByRole("button", { name: "Зарын үйлдэл" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("menuitem", { name: "Засах" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Хуулбарлах" })).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Хаах (ажилтнаа авсан)" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("menuitem", { name: "Түр зогсоох" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(screen.getByRole("menuitem", { name: "Засах" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("menuitem", { name: "Хаах (ажилтнаа авсан)" })).toHaveFocus();
  });

  it("Enter сонгож, цэс хаагдана; фокус товч руу буцна", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<AdMenu onEdit={onEdit} />);
    const trigger = screen.getByRole("button", { name: "Зарын үйлдэл" });
    trigger.focus();
    await user.keyboard("{Enter}");
    await user.keyboard("{Enter}");
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("Esc хааж, фокус товч руу буцна; сонголт хийгдэхгүй", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<AdMenu onEdit={onEdit} />);
    const trigger = screen.getByRole("button", { name: "Зарын үйлдэл" });
    await user.click(trigger);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("хулганаар дарж сонгоно; идэвхгүй мөр сонгогдохгүй", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AdMenu onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Зарын үйлдэл" }));
    await user.click(screen.getByRole("menuitem", { name: "Хаах (ажилтнаа авсан)" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("label-гүй бол нээх товчны нэрээр нэрлэгдэнэ; толгой ба холбоос мөр (aria-current)", async () => {
    render(
      <Menu.Root>
        <Menu.Trigger asChild>
          <IconButton icon={User} label="Хэрэглэгчийн цэс" />
        </Menu.Trigger>
        <Menu.Content header={<Menu.Header title="[ОВОГ НЭР]" hint="Ажил горилогч" />}>
          <Menu.LinkItem href="/me" icon={User} current>
            Миний анкет
          </Menu.LinkItem>
          <Menu.Separator />
          <Menu.Item icon={LogOut}>Гарах</Menu.Item>
        </Menu.Content>
      </Menu.Root>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Хэрэглэгчийн цэс" }));
    const menu = screen.getByRole("menu", { name: "Хэрэглэгчийн цэс" });
    expect(menu.firstElementChild).toHaveClass("hr-x-menu-head");
    expect(menu.firstElementChild).toHaveTextContent("[ОВОГ НЭР]Ажил горилогч");
    const link = screen.getByRole("menuitem", { name: "Миний анкет" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/me");
    expect(link).toHaveClass("hr-menu__item");
    expect(link).toHaveAttribute("aria-current", "page");
  });
});
