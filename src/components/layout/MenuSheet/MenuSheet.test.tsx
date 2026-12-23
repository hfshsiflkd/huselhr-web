import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AuthContext, createSessionStore } from "@/components/auth/context";
import { TabBarMenuButton } from "@/components/layout/TabBar/TabBarMenuButton";
import type { Me } from "@/lib/api/schema";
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

  it("ажил олгогч: самбарын арван хэсэг тоотойгоо, «Гарах», нэвтрэх холбоосгүй (D-011)", async () => {
    const user = userEvent.setup();
    const me = { id: "e", role: "employer", displayName: "[БАЙГУУЛЛАГЫН НЭР]", counts: { jobs: 6, applicationsNew: 5, messagesUnread: 0 } } as unknown as Me;
    render(
      <AuthContext value={{ login: async () => me, logout: () => {}, session: createSessionStore({ user: me, active: true, ready: true }) }}>
        <MenuSheet trigger={<TabBarMenuButton />} />
      </AuthContext>,
    );
    await user.click(screen.getByRole("button", { name: "Цэс" }));
    const nav = screen.getByRole("navigation", { name: "Ажил олгогчийн самбар" });
    expect(within(nav).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/employer",
      "/employer/post",
      "/employer/jobs",
      "/employer/applications",
      "/employer/pool",
      "/employer/stats",
      "/employer/messages",
      "/employer/org",
      "/employer/contract",
      "/employer/extra",
    ]);
    expect(within(nav).getByRole("link", { name: /Ирсэн өргөдөл/ })).toHaveTextContent("5");
    expect(within(nav).getByRole("link", { name: "Мэдээлэл солилцох" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Гарах" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Нэвтрэх" })).toBeNull();
  });
});
