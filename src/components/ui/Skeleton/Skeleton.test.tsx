import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton, SkeletonItem, SkeletonJobList, SkeletonStat } from ".";

describe("Skeleton", () => {
  it("hr-skel, aria-hidden, хэмжээ", () => {
    const { container } = render(<Skeleton width="46%" height={18} />);
    const block = container.firstElementChild as HTMLElement;
    expect(block.className).toBe("hr-skel");
    expect(block).toHaveAttribute("aria-hidden", "true");
    expect(block.style.width).toBe("46%");
    expect(block.style.height).toBe("18px");
  });

  it("circle", () => {
    const { container } = render(<Skeleton width={44} height={44} circle />);
    expect(container.firstElementChild).toHaveClass("hr-skel", "hr-x-skel-circle");
  });
});

describe("SkeletonJobList", () => {
  it("aria-busy + шошготой контейнер, мөрүүд туслах технологиос нуугдсан", () => {
    render(<SkeletonJobList label="Зар ачаалж байна" />);
    const list = screen.getByRole("status", { name: "Зар ачаалж байна" });
    expect(list).toHaveAttribute("aria-busy", "true");
    expect(list.className).toBe("hr-joblist");
    const rows = list.querySelectorAll(".hr-job");
    expect(rows).toHaveLength(3);
    rows.forEach((row) => expect(row).toHaveAttribute("aria-hidden", "true"));
    expect(rows[0].querySelector(".hr-logo.hr-skel")).not.toBeNull();
    expect(rows[0].querySelectorAll(".hr-job__body .hr-skel")).toHaveLength(6);
  });

  it("card, count", () => {
    render(<SkeletonJobList card count={1} />);
    const list = screen.getByRole("status", { name: "Ачаалж байна" });
    expect(list).toHaveClass("hr-card", "hr-joblist");
    expect(list.querySelectorAll(".hr-job")).toHaveLength(1);
  });
});

describe("SkeletonStat, SkeletonItem", () => {
  it("картууд aria-busy, анхдагч шошго «Ачаалж байна»", () => {
    render(
      <>
        <SkeletonStat />
        <SkeletonItem label="Мэдэгдэл ачаалж байна" />
      </>,
    );
    const stat = screen.getByRole("status", { name: "Ачаалж байна" });
    expect(stat).toHaveClass("hr-card", "hr-x-skel-stat");
    expect(stat).toHaveAttribute("aria-busy", "true");
    const item = screen.getByRole("status", { name: "Мэдэгдэл ачаалж байна" });
    expect(item.querySelector(".hr-x-skel-circle")).not.toBeNull();
  });
});
