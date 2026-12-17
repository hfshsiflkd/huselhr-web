import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoadMore } from ".";

describe("LoadMore", () => {
  it("тоолуур ба «Цааш үзэх (үлдсэн)», дарахад onLoadMore", async () => {
    const onLoadMore = vi.fn();
    const { container } = render(<LoadMore shown={8} total={18} onLoadMore={onLoadMore} />);
    expect(container.firstElementChild).toHaveClass("hr-loadmore");
    expect(screen.getByText("8 / 18 зар")).toHaveClass("hr-pagination__range");
    const btn = screen.getByRole("button", { name: "Цааш үзэх (10)" });
    expect(btn).toHaveClass("hr-btn", "hr-btn--sec", "hr-btn--block");
    await userEvent.click(btn);
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it("ачаалж буй: aria-busy, «Ачаалж байна…», давхар дуудахгүй", async () => {
    const onLoadMore = vi.fn();
    render(<LoadMore shown={8} total={18} loading onLoadMore={onLoadMore} />);
    const btn = screen.getByRole("button", { name: "Ачаалж байна…" });
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn.querySelector(".hr-spinner")).not.toBeNull();
    await userEvent.click(btn);
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it("алдаа: role=alert текст, «Дахин оролдох» onLoadMore-ийг дуудна", async () => {
    const onLoadMore = vi.fn();
    render(<LoadMore shown={8} total={18} error onLoadMore={onLoadMore} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("hr-error-text");
    expect(alert).toHaveTextContent("Ачаалж чадсангүй.");
    expect(screen.queryByText("8 / 18 зар")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Дахин оролдох" }));
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it("бүгд ачаалагдсан бол товчгүй", () => {
    render(<LoadMore shown={18} total={18} />);
    expect(screen.getByText("18 / 18 зар")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
