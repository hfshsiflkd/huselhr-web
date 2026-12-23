import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Tabs, TabsNav, type TabsNavItem } from ".";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeAll(() => {
  // Radix Popper (DropdownMenu) jsdom-д байхгүй ResizeObserver ашигладаг.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

function JobTabs({ vertical = false }: { vertical?: boolean }) {
  return (
    <Tabs.Root defaultValue="all" orientation={vertical ? "vertical" : "horizontal"}>
      <Tabs.List label="Зарын төрөл">
        <Tabs.Tab value="all" count={18}>
          Бүх зар
        </Tabs.Tab>
        <Tabs.Tab value="new" count={4}>
          Шинээр нэмэгдсэн
        </Tabs.Tab>
        <Tabs.Tab value="intern" count={0} disabled>
          Дадлага
        </Tabs.Tab>
        <Tabs.Tab value="offers" badge={{ count: 1, tone: "unread" }}>
          Ирсэн санал
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="all">Бүх зарын жагсаалт</Tabs.Panel>
      <Tabs.Panel value="new">Шинэ зарын жагсаалт</Tabs.Panel>
      <Tabs.Panel value="intern">Дадлагын жагсаалт</Tabs.Panel>
      <Tabs.Panel value="offers">Саналын жагсаалт</Tabs.Panel>
    </Tabs.Root>
  );
}

describe("Tabs", () => {
  it("tablist, tab, aria-selected, тоо, roving tabindex", () => {
    render(<JobTabs />);
    const list = screen.getByRole("tablist", { name: "Зарын төрөл" });
    expect(list.className).toBe("hr-tabs");
    const all = screen.getByRole("tab", { name: "Бүх зар 18" });
    expect(all).toHaveClass("hr-tab");
    expect(all).toHaveAttribute("aria-selected", "true");
    expect(all.querySelector(".hr-tab__count")).toHaveTextContent("18");
    const fresh = screen.getByRole("tab", { name: "Шинээр нэмэгдсэн 4" });
    expect(fresh).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tab", { name: "Дадлага 0" })).toBeDisabled();
    expect(screen.getByRole("tab", { name: "Ирсэн санал 1" }).querySelector(".hr-badge--unread")).not.toBeNull();
    expect(screen.getByRole("tabpanel", { name: "Бүх зар 18" })).toHaveTextContent("Бүх зарын жагсаалт");
  });

  it("дарахад сонгогдож панель солигдоно", async () => {
    render(<JobTabs />);
    await userEvent.click(screen.getByRole("tab", { name: "Шинээр нэмэгдсэн 4" }));
    expect(screen.getByRole("tab", { name: "Шинээр нэмэгдсэн 4" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Шинэ зарын жагсаалт");
  });

  it("←→, Home, End: идэвхгүй табыг алгасна", async () => {
    render(<JobTabs />);
    await userEvent.tab();
    expect(screen.getByRole("tab", { name: "Бүх зар 18" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Шинээр нэмэгдсэн 4" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Шинээр нэмэгдсэн 4" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Ирсэн санал 1" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Бүх зар 18" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Ирсэн санал 1" })).toHaveFocus();
  });

  it("босоо: hr-tabs--vertical, aria-orientation, ↑↓", async () => {
    render(<JobTabs vertical />);
    const list = screen.getByRole("tablist", { name: "Зарын төрөл" });
    expect(list).toHaveClass("hr-tabs", "hr-tabs--vertical");
    expect(list).toHaveAttribute("aria-orientation", "vertical");
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: "Шинээр нэмэгдсэн 4" })).toHaveFocus();
  });
});

const employerItems: TabsNavItem[] = [
  { href: "/employer", label: "Тойм" },
  { href: "/employer/ads", label: "Миний зарууд", count: 6 },
  { href: "/employer/apps", label: "Ирсэн өргөдөл", badge: { count: 3, tone: "unread" } },
  { href: "/employer/pool", label: "Горилогчийн сан" },
  { href: "/employer/stats", label: "Статистик" },
  { href: "/employer/org", label: "Байгууллагын мэдээлэл" },
  { href: "/employer/settings", label: "Тохиргоо" },
];

describe("TabsNav", () => {
  it("nav, холбоос, aria-current, тоо, утасны сонгогч", () => {
    render(<TabsNav label="Ажил олгогчийн самбар" items={employerItems} currentHref="/employer" visibleCount={4} />);
    const nav = screen.getByRole("navigation", { name: "Ажил олгогчийн самбар" });
    expect(nav.querySelector(".hr-tabs")).toHaveClass("hr-tabs", "hr-tabs--overflow", "hr-tabs--collapse");
    const overview = within(nav).getByRole("link", { name: "Тойм" });
    expect(overview).toHaveClass("hr-tab");
    expect(overview).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Миний зарууд 6" })).not.toHaveAttribute("aria-current");
    expect(within(nav).queryByRole("link", { name: "Статистик" })).toBeNull();
    const select = within(nav).getByRole("combobox", { name: "Самбарын хэсэг" });
    expect(select).toHaveClass("hr-select");
    expect(select.closest("label")).toHaveClass("hr-tabs-select");
    expect(select).toHaveValue("/employer");
    expect(within(select).getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Тойм",
      "Миний зарууд (6)",
      "Ирсэн өргөдөл (3)",
      "Горилогчийн сан",
      "Статистик",
      "Байгууллагын мэдээлэл",
      "Тохиргоо",
    ]);
  });

  it("сонгогч солиход тэр хэсэг рүү шилжинэ", async () => {
    render(<TabsNav label="Ажил олгогчийн самбар" items={employerItems} currentHref="/employer" visibleCount={4} />);
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Самбарын хэсэг" }), "/employer/stats");
    expect(push).toHaveBeenCalledWith("/employer/stats");
  });

  it("«Бусад ▾»: aria-haspopup, aria-expanded, цэс дарахад нээгдэнэ", async () => {
    render(<TabsNav label="Ажил олгогчийн самбар" items={employerItems} currentHref="/employer" visibleCount={4} />);
    const more = screen.getByRole("button", { name: "Бусад (3)" });
    expect(more).toHaveClass("hr-tab", "hr-tab--more");
    expect(more).not.toHaveClass("is-current");
    expect(more).toHaveAttribute("aria-haspopup", "menu");
    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(more.parentElement).toHaveClass("hr-tabs__more");
    await userEvent.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass("hr-popover");
    expect(menu.firstElementChild).toHaveClass("hr-menu");
    const items = within(menu).getAllByRole("menuitem");
    expect(items.map((i) => i.textContent)).toEqual(["Статистик", "Байгууллагын мэдээлэл", "Тохиргоо"]);
    items.forEach((item) => expect(item).toHaveClass("hr-menu__item"));
    expect(items[0]).toHaveAttribute("href", "/employer/stats");
  });

  it("гараар: Enter нээж эхний мөрөнд фокус, ↓ шилжинэ, Esc хааж фокус товч руу буцна", async () => {
    render(<TabsNav label="Ажил олгогчийн самбар" items={employerItems} currentHref="/employer" visibleCount={4} />);
    const more = screen.getByRole("button", { name: "Бусад (3)" });
    more.focus();
    await userEvent.keyboard("{Enter}");
    const items = within(screen.getByRole("menu")).getAllByRole("menuitem");
    expect(items[0]).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(items[1]).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(items[2]).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(more).toHaveFocus();
  });

  it("сонгосон хэсэг «Бусад» дотор: товч тэр нэрийг is-current-аар, цэсний мөр aria-current", async () => {
    render(
      <TabsNav label="Ажил олгогчийн самбар" items={employerItems} currentHref="/employer/stats" visibleCount={4} />,
    );
    const more = screen.getByRole("button", { name: "Бусад: Статистик" });
    expect(more).toHaveClass("hr-tab--more", "is-current");
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
    await userEvent.click(more);
    expect(screen.getByRole("menuitem", { name: "Статистик" })).toHaveAttribute("aria-current", "page");
  });

  it("visibleCount, collapse өгөөгүй бол «Бусад» ба сонгогчгүй", () => {
    render(
      <TabsNav label="Миний самбар" items={employerItems.slice(0, 3)} currentHref="/employer/ads" collapse={false} />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getByRole("navigation").querySelector(".hr-tabs")!.className).toBe("hr-tabs");
    expect(screen.getByRole("link", { name: "Ирсэн өргөдөл 3" }).querySelector(".hr-badge")).not.toBeNull();
  });
});
