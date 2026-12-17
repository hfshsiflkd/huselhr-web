import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Bell } from "lucide-react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { IconButton } from "@/components/ui/IconButton";
import { NotificationItem, Popover } from ".";

beforeAll(() => {
  // jsdom-д байхгүй, Radix Popper (useSize) ашигладаг.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

function Notifications({ onMarkAll = () => {} }: { onMarkAll?: () => void }) {
  return (
    <>
      <Popover.Root>
        <Popover.Trigger asChild>
          <IconButton icon={Bell} label="Мэдэгдэл, 2 уншаагүй" badge={{ count: 2, tone: "unread" }} />
        </Popover.Trigger>
        <Popover.Content
          title="Мэдэгдэл"
          action={<Popover.Action onClick={onMarkAll}>Бүгдийг уншсан болгох</Popover.Action>}
        >
          <NotificationItem unread date="Өнөөдөр">
            [БАЙГУУЛЛАГЫН НЭР] танд ярилцлагын санал илгээлээ.
          </NotificationItem>
          <NotificationItem date="2026.12.09">Анкет 30 хоног хүчинтэй. Самбараасаа сунгах боломжтой.</NotificationItem>
        </Popover.Content>
      </Popover.Root>
      <button type="button">Гадна</button>
    </>
  );
}

describe("Popover", () => {
  it("нээх товч aria-haspopup=dialog, aria-expanded-ийг сольно", async () => {
    render(<Notifications />);
    const trigger = screen.getByRole("button", { name: "Мэдэгдэл, 2 уншаагүй" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("hr-popover (role=dialog) гарчгаар нэрлэгдэж, толгойд үйлдэлтэй; фокус дотор орно", async () => {
    const onMarkAll = vi.fn();
    render(<Notifications onMarkAll={onMarkAll} />);
    await userEvent.click(screen.getByRole("button", { name: "Мэдэгдэл, 2 уншаагүй" }));
    const popover = screen.getByRole("dialog", { name: "Мэдэгдэл" });
    expect(popover).toHaveClass("hr-popover");
    expect(popover.firstElementChild).toHaveClass("hr-popover__head");

    const action = within(popover).getByRole("button", { name: "Бүгдийг уншсан болгох" });
    expect(action).toHaveClass("hr-link");
    expect(action).toHaveFocus();
    await userEvent.click(action);
    expect(onMarkAll).toHaveBeenCalledTimes(1);
  });

  it("Esc хааж, фокус товч руу буцна", async () => {
    render(<Notifications />);
    const trigger = screen.getByRole("button", { name: "Мэдэгдэл, 2 уншаагүй" });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("гадна дарахад хаагдана", async () => {
    render(<Notifications />);
    await userEvent.click(screen.getByRole("button", { name: "Мэдэгдэл, 2 уншаагүй" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Гадна" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("толгойгүй үед label-аар нэрлэгдэнэ", async () => {
    render(
      <Popover.Root defaultOpen>
        <Popover.Trigger>Нээх</Popover.Trigger>
        <Popover.Content label="Мэдэгдэл">
          <span>Ачаалж байна</span>
        </Popover.Content>
      </Popover.Root>,
    );
    const popover = screen.getByRole("dialog", { name: "Мэдэгдэл" });
    expect(popover.querySelector(".hr-popover__head")).toBeNull();
  });
});

describe("NotificationItem", () => {
  it("уншаагүй: data-unread, цэг aria-hidden, «Уншаагүй: » далд текст нэрэнд орно", () => {
    render(
      <NotificationItem unread date="Өнөөдөр">
        [БАЙГУУЛЛАГЫН НЭР] танд ярилцлагын санал илгээлээ.
      </NotificationItem>,
    );
    // jsdom-ийн нэр тооцоолол span бүрийг trim хийдэг тул «Уншаагүй:»-ийн дараах зайг заавал гэж үзэхгүй.
    const item = screen.getByRole("button", {
      name: /^Уншаагүй:\s?\[БАЙГУУЛЛАГЫН НЭР\] танд ярилцлагын санал илгээлээ\.\s?Өнөөдөр$/,
    });
    expect(item).toHaveClass("hr-nitem");
    expect(item).toHaveAttribute("data-unread", "true");
    expect(item).toHaveAttribute("type", "button");
    expect(item.querySelector(".hr-nitem__dot")).toHaveAttribute("aria-hidden", "true");
    expect(item.querySelector(".hr-sr")).toHaveTextContent("Уншаагүй:");
    expect(item.querySelector(".hr-nitem__date")).toHaveTextContent("Өнөөдөр");
  });

  it("уншсан: data-unread байхгүй, далд текстгүй", () => {
    render(<NotificationItem date="2026.12.09">Анкет 30 хоног хүчинтэй.</NotificationItem>);
    const item = screen.getByRole("button", { name: "Анкет 30 хоног хүчинтэй.2026.12.09" });
    expect(item).not.toHaveAttribute("data-unread");
    expect(item.querySelector(".hr-sr")).toBeNull();
  });
});
