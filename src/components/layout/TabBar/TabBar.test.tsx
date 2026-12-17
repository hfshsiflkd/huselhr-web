import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TabBar } from "./index";
import { TabBarMenuButton } from "./TabBarMenuButton";

const pathname = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

describe("TabBar", () => {
  it("зочны 4 зүйл ба D-001-ийн 5 дахь «Цэс»", () => {
    render(<TabBar role="guest" menu={<TabBarMenuButton />} />);
    const nav = screen.getByRole("navigation", { name: "Доод цэс" });
    expect(within(nav).getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Нүүр",
      "Хадгалсан",
      "Зар оруулах",
      "Нэвтрэх",
    ]);
    expect(within(nav).getByRole("button", { name: "Цэс" })).toBeInTheDocument();
  });

  it("одоогийн зүйл aria-current, уншаагүй тоо нэрэнд орно", () => {
    pathname.current = "/me/alerts";
    render(<TabBar role="seeker" badges={{ "/me/alerts": 3 }} />);
    expect(screen.getByRole("link", { name: "Мэдэгдэл, 3 уншаагүй" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Нүүр" })).not.toHaveAttribute("aria-current");
  });

  it("ажил олгогчийн самбар дэд хуудсанд «Зарууд» идэвхтэй", () => {
    pathname.current = "/employer/jobs/7";
    render(<TabBar role="employer" />);
    expect(screen.getByRole("link", { name: "Зарууд" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Самбар" })).not.toHaveAttribute("aria-current");
  });
});
