import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CompanyCard, CompanyHead, FollowButton, SupporterTag, formatCompanyMeta, formatOpenJobs } from ".";

const NAME = "[БАЙГУУЛЛАГЫН НЭР]";

describe("formatOpenJobs, formatCompanyMeta", () => {
  it("тоо, 0 бол «Одоогоор нээлттэй зар алга»", () => {
    expect(formatOpenJobs(3)).toBe("3 нээлттэй зар");
    expect(formatOpenJobs(0)).toBe("Одоогоор нээлттэй зар алга");
    expect(formatOpenJobs(-1)).toBe("Одоогоор нээлттэй зар алга");
  });

  it("дэмжигч бол «Дэмжигч [ОН] оноос», биш бол харуулахгүй", () => {
    expect(formatCompanyMeta({ openJobs: 3, supporterSince: 2025 })).toBe("3 нээлттэй зар · Дэмжигч 2025 оноос");
    expect(formatCompanyMeta({ openJobs: 3 })).toBe("3 нээлттэй зар");
    expect(formatCompanyMeta({ openJobs: 3, note: "Шинэ зар гарвал мэдэгдэнэ" })).toBe(
      "3 нээлттэй зар · Шинэ зар гарвал мэдэгдэнэ",
    );
  });
});

describe("SupporterTag", () => {
  it("«Дэмжигч · 2025 оноос», award дүрс aria-hidden", () => {
    render(<SupporterTag since={2025} />);
    const tag = screen.getByText("Дэмжигч · 2025 оноос");
    expect(tag).toHaveClass("hr-tag", "hr-tag--supporter");
    expect(tag.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("FollowButton", () => {
  it("«Дагах» ↔ «Дагаж байна», aria-pressed, sec sm", () => {
    const { rerender } = render(<FollowButton following={false} />);
    const btn = screen.getByRole("button", { name: "Дагах" });
    expect(btn).toHaveClass("hr-btn", "hr-btn--sec", "hr-btn--sm");
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(btn.querySelector("svg")).toBeNull();

    rerender(<FollowButton following />);
    expect(screen.getByRole("button", { name: "Дагаж байна" })).toHaveAttribute("aria-pressed", "true");
  });

  it("withIcon, md, onClick", async () => {
    const onClick = vi.fn();
    render(<FollowButton following={false} size="md" withIcon onClick={onClick} />);
    const btn = screen.getByRole("button", { name: "Дагах" });
    expect(btn).not.toHaveClass("hr-btn--sm");
    expect(btn.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("CompanyCard", () => {
  it("rail: лого 40 aria-hidden, нэр холбоос, мета, үйлдэл нэрийн доор", () => {
    const { container } = render(
      <CompanyCard
        variant="rail"
        name={NAME}
        href="/companies/x"
        openJobs={3}
        supporterSince={2025}
        action={<FollowButton following={false} />}
      />,
    );
    const row = container.firstElementChild as HTMLElement;
    expect(row).toHaveClass("hr-company", "hr-company--rail");

    const logo = row.querySelector(".hr-logo");
    expect(logo).toHaveClass("hr-logo--40");
    expect(logo).toHaveAttribute("aria-hidden", "true");
    expect(logo).toHaveTextContent("БН");

    const link = screen.getByRole("link", { name: NAME });
    expect(link).toHaveClass("hr-company__name");
    expect(link).toHaveAttribute("href", "/companies/x");
    expect(screen.getByText("3 нээлттэй зар · Дэмжигч 2025 оноос")).toHaveClass("hr-company__meta");

    const body = row.querySelector(".hr-company__body");
    expect(body?.lastElementChild).toBe(screen.getByRole("button", { name: "Дагах" }));
  });

  it("default: үйлдэл body-гийн гадна, баруун талд", () => {
    const { container } = render(
      <CompanyCard name={NAME} href="/companies/x" openJobs={0} action={<FollowButton following />} />,
    );
    const row = container.firstElementChild as HTMLElement;
    expect(row.className).toBe("hr-company");
    expect(row.lastElementChild).toBe(screen.getByRole("button", { name: "Дагаж байна" }));
    expect(screen.getByText("Одоогоор нээлттэй зар алга")).toBeInTheDocument();
    expect(screen.queryByText(/Дэмжигч/)).toBeNull();
  });
});

describe("CompanyHead", () => {
  it("h1 нэр, лого 64 aria-hidden, мета, таг, үйлдэл", () => {
    const { container } = render(
      <CompanyHead
        name={NAME}
        meta={["[ҮЙЛ АЖИЛЛАГААНЫ ЧИГЛЭЛ]", "Улаанбаатар"]}
        openJobs={3}
        supporterSince={2025}
        action={<FollowButton following={false} size="md" withIcon />}
      />,
    );
    expect(container.firstElementChild).toHaveClass("hr-company-head");
    expect(screen.getByRole("heading", { level: 1, name: NAME })).toHaveClass("hr-company-head__name");
    const logo = container.querySelector(".hr-logo");
    expect(logo).toHaveClass("hr-logo--64");
    expect(logo).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("[ҮЙЛ АЖИЛЛАГААНЫ ЧИГЛЭЛ] · Улаанбаатар")).toHaveClass("hr-company__meta");
    expect(screen.getByText("Дэмжигч · 2025 оноос")).toHaveClass("hr-tag--supporter");
    expect(screen.getByText("3 нээлттэй зар")).toHaveClass("hr-tag");
    expect(screen.getByRole("button", { name: "Дагах" })).toHaveAttribute("aria-pressed", "false");
  });

  it("дэмжигч биш бол таггүй", () => {
    render(<CompanyHead name={NAME} openJobs={2} />);
    expect(screen.queryByText(/Дэмжигч/)).toBeNull();
    expect(screen.getByText("2 нээлттэй зар")).toBeInTheDocument();
  });
});
