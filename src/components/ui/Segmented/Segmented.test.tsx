import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Segmented, type SegmentedOption } from ".";

const stages: SegmentedOption[] = [
  { value: "all", label: "Бүгд" },
  { value: "new", label: "Шинэ" },
  { value: "seen", label: "Үзсэн" },
  { value: "interview", label: "Ярилцлага" },
];

describe("Segmented", () => {
  it("radiogroup + radio, aria-checked, roving tabindex", () => {
    render(<Segmented label="Шат" options={stages} defaultValue="all" />);
    const group = screen.getByRole("radiogroup", { name: "Шат" });
    expect(group).toHaveClass("hr-seg");
    const all = screen.getByRole("radio", { name: "Бүгд" });
    const fresh = screen.getByRole("radio", { name: "Шинэ" });
    expect(all).toHaveClass("hr-seg__item");
    expect(all).toHaveAttribute("type", "button");
    expect(all).toHaveAttribute("aria-checked", "true");
    expect(all).toHaveAttribute("tabindex", "0");
    expect(fresh).toHaveAttribute("aria-checked", "false");
    expect(fresh).toHaveAttribute("tabindex", "-1");
  });

  it("дарахад сонгоно, onValueChange", async () => {
    const onValueChange = vi.fn();
    render(<Segmented label="Шат" options={stages} defaultValue="all" onValueChange={onValueChange} />);
    const seen = screen.getByRole("radio", { name: "Үзсэн" });
    await userEvent.click(seen);
    expect(seen).toHaveAttribute("aria-checked", "true");
    expect(seen).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: "Бүгд" })).toHaveAttribute("aria-checked", "false");
    expect(onValueChange).toHaveBeenCalledWith("seen");
  });

  it("гар: Tab сонгогдсон руу, ←→ Home End шилжиж сонгоно, идэвхгүйг алгасна", async () => {
    const options: SegmentedOption[] = [...stages.slice(0, 3), { value: "interview", label: "Ярилцлага", disabled: true }];
    render(<Segmented label="Шат" options={options} defaultValue="new" />);
    await userEvent.tab();
    const fresh = screen.getByRole("radio", { name: "Шинэ" });
    expect(fresh).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    const seen = screen.getByRole("radio", { name: "Үзсэн" });
    expect(seen).toHaveFocus();
    expect(seen).toHaveAttribute("aria-checked", "true");

    await userEvent.keyboard("{ArrowRight}");
    const all = screen.getByRole("radio", { name: "Бүгд" });
    expect(all).toHaveFocus();
    expect(all).toHaveAttribute("aria-checked", "true");

    await userEvent.keyboard("{ArrowLeft}");
    expect(seen).toHaveFocus();

    await userEvent.keyboard("{Home}");
    expect(all).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(seen).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Ярилцлага" })).toBeDisabled();
  });

  it("сонголтгүй үед эхний идэвхтэй хэсэг tabbable", () => {
    render(<Segmented label="Шат" options={stages} />);
    expect(screen.getByRole("radio", { name: "Бүгд" })).toHaveAttribute("tabindex", "0");
    expect(screen.getAllByRole("radio").filter((r) => r.getAttribute("aria-checked") === "true")).toHaveLength(0);
  });

  it("controlled, aria-labelledby, name → нуусан input", async () => {
    function Example() {
      const [value, setValue] = useState("daily");
      return (
        <>
          <h3 id="freq">Давтамж</h3>
          <Segmented
            aria-labelledby="freq"
            name="frequency"
            value={value}
            onValueChange={setValue}
            options={[
              { value: "daily", label: "Өдөр бүр" },
              { value: "weekly", label: "7 хоног бүр" },
            ]}
          />
        </>
      );
    }
    const { container } = render(<Example />);
    expect(screen.getByRole("radiogroup", { name: "Давтамж" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "7 хоног бүр" }));
    expect(screen.getByRole("radio", { name: "7 хоног бүр" })).toHaveAttribute("aria-checked", "true");
    expect(container.querySelector('input[name="frequency"]')).toHaveValue("weekly");
  });
});
