import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Salary } from "@/lib/format/salary";
import { SalaryRange } from ".";

const month = (rest: Partial<Salary>): Salary => ({ negotiable: false, period: "month", ...rest });

describe("SalaryRange", () => {
  it("муж: дүн + «/ сар»", () => {
    const { container } = render(<SalaryRange salary={month({ min: 2500000, max: 3500000 })} />);
    const root = container.firstElementChild;
    expect(root?.className).toBe("hr-salary");
    expect(screen.getByText("2,500,000 – 3,500,000₮")).toHaveClass("hr-salary__amount");
    expect(screen.getByText("/ сар")).toHaveClass("hr-salary__period");
  });

  it("зөвхөн доод, зөвхөн дээд", () => {
    render(
      <>
        <SalaryRange salary={month({ min: 1800000 })} />
        <SalaryRange salary={month({ max: 3000000 })} />
      </>,
    );
    expect(screen.getByText("1,800,000₮-аас")).toBeInTheDocument();
    expect(screen.getByText("3,000,000₮ хүртэл")).toBeInTheDocument();
    expect(screen.getAllByText("/ сар")).toHaveLength(2);
  });

  it("тохиролцоно: hr-salary--negotiable, хугацаагүй", () => {
    const { container } = render(<SalaryRange salary={{ negotiable: true, period: "month" }} />);
    expect(container.firstElementChild).toHaveClass("hr-salary", "hr-salary--negotiable");
    expect(screen.getByText("Цалин тохиролцоно")).toHaveClass("hr-salary__amount");
    expect(container.querySelector(".hr-salary__period")).toBeNull();
  });

  it("0 дүн → «Цалин тохиролцоно», «0 – 0₮» биш", () => {
    const { container } = render(<SalaryRange salary={month({ min: 0, max: 0 })} />);
    expect(container).toHaveTextContent("Цалин тохиролцоно");
    expect(container).not.toHaveTextContent("0 – 0₮");
    expect(container.firstElementChild).toHaveClass("hr-salary--negotiable");
  });

  it("lg, өдөр", () => {
    const { container } = render(
      <SalaryRange size="lg" salary={{ min: 80000, max: 100000, negotiable: false, period: "day" }} />,
    );
    expect(container.firstElementChild).toHaveClass("hr-salary", "hr-salary--lg");
    expect(screen.getByText("80,000 – 100,000₮")).toBeInTheDocument();
    expect(screen.getByText("/ өдөр")).toBeInTheDocument();
  });
});
