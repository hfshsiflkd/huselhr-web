import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./index";

vi.mock("next/navigation", () => ({ usePathname: () => "/employers" }));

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
});
