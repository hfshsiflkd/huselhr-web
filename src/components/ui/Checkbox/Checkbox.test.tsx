import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox, CheckboxGroup } from ".";

describe("Checkbox", () => {
  it("label.hr-check доторх native checkbox, тоо нэрэнд зайтай орно", () => {
    render(<Checkbox label="Худалдааны төлөөлөгч" count={5} />);
    const checkbox = screen.getByRole("checkbox", { name: "Худалдааны төлөөлөгч 5" });
    expect(checkbox.closest("label")).toHaveClass("hr-check");
    expect(checkbox.closest("label")).not.toHaveClass("is-disabled");
    expect(screen.getByText("5")).toHaveClass("hr-count");
  });

  it("дарахад сонгогдож onChange дуудагдана", async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Өдрийн ажил" onChange={onChange} />);
    const checkbox = screen.getByRole("checkbox", { name: "Өдрийн ажил" });
    await userEvent.click(screen.getByText("Өдрийн ажил"));
    expect(checkbox).toBeChecked();
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("Space товчоор сонгогдоно", async () => {
    render(<Checkbox label="Автомашингүй" />);
    await userEvent.tab();
    const checkbox = screen.getByRole("checkbox", { name: "Автомашингүй" });
    expect(checkbox).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(checkbox).toBeChecked();
  });

  it("disabled → шошгонд is-disabled", () => {
    render(<Checkbox label="Захирал" count={0} disabled />);
    const checkbox = screen.getByRole("checkbox", { name: "Захирал 0" });
    expect(checkbox).toBeDisabled();
    expect(checkbox.closest("label")).toHaveClass("hr-check", "is-disabled");
  });
});

describe("CheckboxGroup", () => {
  it("fieldset + legend-ээр нэрлэгдэнэ", () => {
    render(
      <CheckboxGroup legend="Ажлын төрөл">
        <Checkbox label="Өдрийн ажил" />
        <Checkbox label="Гадуур ажил" />
      </CheckboxGroup>,
    );
    const group = screen.getByRole("group", { name: "Ажлын төрөл" });
    expect(group).toHaveClass("hr-fieldset");
    expect(screen.getByText("Ажлын төрөл")).toHaveClass("hr-label");
    expect(group).not.toHaveAttribute("aria-describedby");
  });

  it("алдаа: бүлгийн доор, fieldset-ийн тайлбар", () => {
    render(
      <CheckboxGroup legend="Гэрээ" error="Нөхцөлийг зөвшөөрнө үү.">
        <Checkbox label="Үйлчилгээний нөхцөлийг зөвшөөрч байна" aria-invalid />
      </CheckboxGroup>,
    );
    const group = screen.getByRole("group", { name: "Гэрээ" });
    expect(group).toHaveAccessibleDescription("Нөхцөлийг зөвшөөрнө үү.");
    expect(screen.getByText("Нөхцөлийг зөвшөөрнө үү.")).toHaveClass("hr-error-text");
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true");
  });

  it("hideLegend → hr-sr", () => {
    render(
      <CheckboxGroup legend="Шүүлтүүр" hideLegend>
        <Checkbox label="Өдрийн ажил" />
      </CheckboxGroup>,
    );
    expect(screen.getByText("Шүүлтүүр")).toHaveClass("hr-sr");
    expect(screen.getByRole("group", { name: "Шүүлтүүр" })).toBeInTheDocument();
  });
});
