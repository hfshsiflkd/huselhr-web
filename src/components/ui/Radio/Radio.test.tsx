import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Radio, RadioGroup } from ".";

describe("RadioGroup + Radio (check)", () => {
  it("fieldset role=radiogroup, legend-ээр нэрлэгдэнэ", () => {
    render(
      <RadioGroup legend="Ажлын цаг">
        <Radio name="hours" value="full" label="Бүтэн цагийн" defaultChecked />
        <Radio name="hours" value="part" label="Бүтэн бус цагийн" />
        <Radio name="hours" value="shift" label="Ээлжийн (одоогоор байхгүй)" disabled />
      </RadioGroup>,
    );
    const group = screen.getByRole("radiogroup", { name: "Ажлын цаг" });
    expect(group.tagName).toBe("FIELDSET");
    expect(group).toHaveClass("hr-fieldset");
    expect(screen.getByText("Ажлын цаг")).toHaveClass("hr-label");
    const full = screen.getByRole("radio", { name: "Бүтэн цагийн" });
    expect(full).toBeChecked();
    expect(full.closest("label")).toHaveClass("hr-check");
    const shift = screen.getByRole("radio", { name: "Ээлжийн (одоогоор байхгүй)" });
    expect(shift).toBeDisabled();
    expect(shift.closest("label")).toHaveClass("hr-check", "is-disabled");
  });

  it("сумаар сонголт солино (native)", async () => {
    render(
      <RadioGroup legend="Ажлын цаг">
        <Radio name="hours" value="full" label="Бүтэн цагийн" />
        <Radio name="hours" value="part" label="Бүтэн бус цагийн" />
      </RadioGroup>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Бүтэн цагийн" }));
    await userEvent.keyboard("{ArrowDown}");
    const part = screen.getByRole("radio", { name: "Бүтэн бус цагийн" });
    expect(part).toBeChecked();
    expect(part).toHaveFocus();
  });

  it("алдаа: aria-invalid, тайлбар, required → aria-required", () => {
    render(
      <RadioGroup legend="Шалтгаан" error="Шалтгаанаа сонгоно уу." required>
        <Radio name="reason" value="fee" variant="choice" label="Ажилд орохын тулд төлбөр шаардсан" required />
      </RadioGroup>,
    );
    const group = screen.getByRole("radiogroup", { name: "Шалтгаан" });
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAttribute("aria-required", "true");
    expect(group).toHaveAccessibleDescription("Шалтгаанаа сонгоно уу.");
    expect(screen.getByText("Шалтгаанаа сонгоно уу.")).toHaveClass("hr-error-text");
  });

  it("hideLegend → hr-sr", () => {
    render(
      <RadioGroup legend="Хэрэглэгчийн төрөл" hideLegend>
        <Radio name="role" value="seeker" label="Ажил горилогч" variant="choice" />
      </RadioGroup>,
    );
    expect(screen.getByText("Хэрэглэгчийн төрөл")).toHaveClass("hr-sr");
    expect(screen.getByRole("radiogroup", { name: "Хэрэглэгчийн төрөл" })).not.toHaveAttribute("aria-invalid");
  });
});

describe("Radio (choice)", () => {
  it("тайлбартай карт: гарчиг нэр, тайлбар description", () => {
    render(
      <RadioGroup legend="Хэрэглэгчийн төрөл">
        <Radio
          name="role"
          value="seeker"
          variant="choice"
          label="Ажил горилогч"
          description="Утасны дугаараар нэвтэрнэ"
          defaultChecked
        />
        <Radio
          name="role"
          value="employer"
          variant="choice"
          label="Ажил олгогч"
          description="Регистрийн дугаараар нэвтэрнэ"
        />
      </RadioGroup>,
    );
    const seeker = screen.getByRole("radio", { name: "Ажил горилогч" });
    expect(seeker).toBeChecked();
    expect(seeker).toHaveAccessibleDescription("Утасны дугаараар нэвтэрнэ");
    expect(seeker.closest("label")).toHaveClass("hr-choice");
    expect(screen.getByText("Ажил горилогч").tagName).toBe("B");
    expect(screen.getByText("Утасны дугаараар нэвтэрнэ")).toHaveClass("hr-hint");
  });

  it("тайлбаргүй карт: <span> доторх текст нэр болно", async () => {
    render(
      <RadioGroup legend="Шалтгаан">
        <Radio name="reason" value="fee" variant="choice" label="Ажилд орохын тулд төлбөр шаардсан" />
      </RadioGroup>,
    );
    const radio = screen.getByRole("radio", { name: "Ажилд орохын тулд төлбөр шаардсан" });
    expect(radio).not.toHaveAttribute("aria-describedby");
    await userEvent.click(screen.getByText("Ажилд орохын тулд төлбөр шаардсан"));
    expect(radio).toBeChecked();
  });
});
