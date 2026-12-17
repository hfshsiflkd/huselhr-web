import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from ".";

describe("Select", () => {
  it("харагдах шошготой native select, chevron дүрс aria-hidden", () => {
    render(
      <Select label="Байршил" hint="Ажлын байрны дүүрэг">
        <option value="">Бүх байршил</option>
        <option value="bzd">Баянзүрх дүүрэг</option>
      </Select>,
    );
    const select = screen.getByRole("combobox", { name: "Байршил" });
    expect(select).toHaveClass("hr-select");
    expect(select).toHaveAccessibleDescription("Ажлын байрны дүүрэг");
    expect(select.parentElement).toHaveClass("hr-select-wrap");
    expect(select.closest("label")).toHaveClass("hr-field");
    expect(select.nextElementSibling).toHaveAttribute("aria-hidden", "true");
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("сонголт солиход onChange", async () => {
    const onChange = vi.fn();
    render(
      <Select label="Байршил" onChange={onChange}>
        <option value="">Бүх байршил</option>
        <option value="bzd">Баянзүрх дүүрэг</option>
      </Select>,
    );
    const select = screen.getByRole("combobox", { name: "Байршил" });
    await userEvent.selectOptions(select, "bzd");
    expect(onChange).toHaveBeenCalledOnce();
    expect(select).toHaveValue("bzd");
  });

  it("алдаа: aria-invalid, алдааны текст тайлбар болно", () => {
    render(
      <Select label="Ажлын байрны түвшин" error="Түвшнээ сонгоно уу." required>
        <option value="">Сонгоно уу</option>
      </Select>,
    );
    const select = screen.getByRole("combobox", { name: "Ажлын байрны түвшин" });
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toBeRequired();
    expect(select).toHaveAccessibleDescription("Түвшнээ сонгоно уу.");
  });

  it("идэвхгүй", () => {
    render(
      <Select label="Дүүрэг" disabled>
        <option>Эхлээд хот сонгоно уу</option>
      </Select>,
    );
    expect(screen.getByRole("combobox", { name: "Дүүрэг" })).toBeDisabled();
  });

  it("busy: disabled + aria-busy, «Ачаалж байна…» ганц сонголт, spinner", () => {
    render(
      <Select label="Ажил мэргэжил" busy>
        <option value="a">Худалдааны төлөөлөгч</option>
      </Select>,
    );
    const select = screen.getByRole("combobox", { name: "Ажил мэргэжил" });
    expect(select).toBeDisabled();
    expect(select).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Ачаалж байна…"]);
    expect(select.parentElement?.querySelector(".hr-spinner")).not.toBeNull();
  });
});
