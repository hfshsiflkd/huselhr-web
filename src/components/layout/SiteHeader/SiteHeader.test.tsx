import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./index";

const path = vi.hoisted(() => ({ current: "" }));
vi.mock("next/navigation", () => ({ usePathname: () => path.current }));
beforeEach(() => {
  path.current = "/employers";
});

describe("SiteHeader", () => {
  it("лого, үндсэн цэс, нэвтрэх ба зар оруулах холбоостой", () => {
    render(<SiteHeader />);
    const banner = screen.getByRole("banner");
    expect(within(banner).getByRole("link", { name: /ХҮСЭЛ HR/ })).toHaveAttribute("href", "/");
    const nav = within(banner).getByRole("navigation", { name: "Үндсэн цэс" });
    expect(within(nav).getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Ажлын зар",
      "Ажил олгогчид",
      "Үйлчилгээ",
      "Бидний тухай",
    ]);
    expect(within(banner).getByRole("link", { name: "Нэвтрэх" })).toHaveAttribute("href", "/login");
    expect(within(banner).getByRole("link", { name: "Зар оруулах" })).toHaveAttribute("href", "/employer/post");
  });

  it("одоогийн хэсэг aria-current, таблетын «Цэс» товч Sheet нээнэ", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Ажил олгогчид" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Ажлын зар" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "Цэс" })).toHaveAttribute("aria-haspopup", "dialog");
  });

  it.each([
    ["/employer/org", "Ажил олгогчид"],
    ["/me/offers", "Ажлын зар"],
  ])("самбарт (%s) «%s» хэсэг идэвхтэй, хуудас өөрөө биш тул aria-current=true", (pathname, section) => {
    path.current = pathname;
    render(<SiteHeader />);
    const current = screen.getAllByRole("link").filter((link) => link.hasAttribute("aria-current"));
    expect(current.map((link) => [link.textContent, link.getAttribute("aria-current")])).toEqual([[section, "true"]]);
  });
});
