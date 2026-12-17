import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./index";

describe("SiteFooter", () => {
  it("4 багана h2 гарчиг ба жагсаалттай", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Ажил горилогчид",
      "Ажил олгогчид",
      "ХҮСЭЛ HR",
      "Холбоо барих",
    ]);
    expect(within(footer).getAllByRole("list")).toHaveLength(4);
  });

  it("гадаад холбоос шинэ цонхонд нээгдэхийг хэлнэ, орлуулагч хэвээр", () => {
    render(<SiteFooter />);
    const external = screen.getByRole("link", { name: /Холбооны сайт/ });
    expect(external).toHaveAttribute("target", "_blank");
    expect(external).toHaveAttribute("rel", "noopener noreferrer");
    // jsdom нь hr-sr доторх эхний зайг тасалдаг; Chrome-д «Холбооны сайт (шинэ цонх)».
    expect(external).toHaveAccessibleName(/^Холбооны сайт ?\(шинэ цонх\)$/);
    expect(screen.getByText("[УТАС]")).toBeInTheDocument();
    expect(screen.getByText(/\[ҮҮСГЭСЭН ОН\]–2026/)).toBeInTheDocument();
  });
});
