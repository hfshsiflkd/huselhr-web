import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoadMore } from "@/components/ui/LoadMore";
import { Pagination, pagerItems } from ".";

describe("pagerItems", () => {
  it("7 ба түүнээс цөөн бол бүгд", () => {
    expect(pagerItems(1, 3)).toEqual([1, 2, 3]);
    expect(pagerItems(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("олон бол «…»: 1 … 4 5 6 … 12", () => {
    expect(pagerItems(5, 12)).toEqual([1, "gap-start", 4, 5, 6, "gap-end", 12]);
    expect(pagerItems(2, 12)).toEqual([1, 2, 3, 4, 5, "gap-end", 12]);
    expect(pagerItems(11, 12)).toEqual([1, "gap-start", 8, 9, 10, 11, 12]);
  });
});

describe("Pagination", () => {
  it("nav, тоолуур, өмнөх идэвхгүй, одоогийн aria-current", () => {
    render(<Pagination page={1} total={18} onPageChange={() => {}} />);
    const nav = screen.getByRole("navigation", { name: "Хуудаслалт" });
    expect(nav).toHaveClass("hr-pagination");
    expect(within(nav).getByText("1–8 / 18 зар")).toHaveClass("hr-pagination__range");
    expect(screen.getByRole("button", { name: "Өмнөх хуудас" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "2" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "Дараагийн хуудас" })).toBeEnabled();
    expect(nav.querySelectorAll(".hr-pager__btn")).toHaveLength(5);
  });

  it("товч дарахад onPageChange", async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={2} total={18} onPageChange={onPageChange} />);
    expect(screen.getByText("9–16 / 18 зар")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "3" }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    await userEvent.click(screen.getByRole("button", { name: "Өмнөх хуудас" }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
  });

  it("href: холбоосууд, сүүлийн хуудсанд дараагийнх идэвхгүй товч", () => {
    render(<Pagination page={3} total={18} href={(p) => `/jobs?page=${p}`} />);
    expect(screen.getByRole("link", { name: "3" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "1" })).toHaveAttribute("href", "/jobs?page=1");
    expect(screen.getByRole("link", { name: "Өмнөх хуудас" })).toHaveAttribute("href", "/jobs?page=2");
    expect(screen.getByRole("button", { name: "Дараагийн хуудас" })).toBeDisabled();
  });

  it("олон хуудас: «…» туслах технологиос нуугдсан", () => {
    const { container } = render(<Pagination page={5} total={96} onPageChange={() => {}} />);
    const gaps = container.querySelectorAll(".hr-x-pager-gap");
    expect(gaps).toHaveLength(2);
    gaps.forEach((gap) => expect(gap).toHaveAttribute("aria-hidden", "true"));
    expect(screen.getByRole("button", { name: "12" })).toBeInTheDocument();
  });

  it("нэг хуудас бол hr-pager байхгүй; LoadMore nav дотор", () => {
    render(
      <Pagination page={1} total={6}>
        <LoadMore shown={6} total={6} />
      </Pagination>,
    );
    const nav = screen.getByRole("navigation", { name: "Хуудаслалт" });
    expect(nav.querySelector(".hr-pager")).toBeNull();
    expect(nav.querySelector(".hr-loadmore")).not.toBeNull();
  });
});
