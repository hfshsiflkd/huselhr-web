import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TabBarMenuButton } from "@/components/layout/TabBar/TabBarMenuButton";
import { MenuSheet } from "./index";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

describe("MenuSheet", () => {
  it("«Цэс» товчоор нээгдэж, гарчигтай dialog, холбоосууд харагдана", async () => {
    const user = userEvent.setup();
    render(<MenuSheet trigger={<TabBarMenuButton />} />);
    await user.click(screen.getByRole("button", { name: "Цэс" }));
    const dialog = screen.getByRole("dialog", { name: "Цэс" });
    const nav = within(dialog).getByRole("navigation", { name: "Цэс" });
    expect(within(nav).getAllByRole("link")).toHaveLength(6);
    expect(within(dialog).getByRole("link", { name: "Нэвтрэх" })).toHaveAttribute("href", "/login");
    expect(within(dialog).getByRole("link", { name: "Бүртгүүлэх" })).toHaveAttribute("href", "/login?mode=register");
  });

  it("Esc хааж, фокусыг нээсэн товч руу буцаана", async () => {
    const user = userEvent.setup();
    render(<MenuSheet trigger={<TabBarMenuButton />} />);
    const trigger = screen.getByRole("button", { name: "Цэс" });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("холбоос дарахад хаагдана", async () => {
    const user = userEvent.setup();
    render(<MenuSheet trigger={<TabBarMenuButton />} />);
    await user.click(screen.getByRole("button", { name: "Цэс" }));
    await user.click(screen.getByRole("link", { name: "Бидний тухай" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
