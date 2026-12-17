import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Toggle, ToggleControl } from ".";

describe("ToggleControl", () => {
  it("role=switch, aria-label-аар нэрлэгдэнэ, uncontrolled", async () => {
    const onCheckedChange = vi.fn();
    render(<ToggleControl label="SMS мэдэгдэл" onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole("switch", { name: "SMS мэдэгдэл" });
    expect(toggle).toHaveClass("hr-toggle");
    expect(toggle).toHaveAttribute("type", "button");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("Space, Enter товчоор солино", async () => {
    render(<ToggleControl label="SMS мэдэгдэл" defaultChecked />);
    await userEvent.tab();
    const toggle = screen.getByRole("switch", { name: "SMS мэдэгдэл" });
    expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await userEvent.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("controlled: эх төлөв өөрчлөхгүй бол хэвээр", async () => {
    const onCheckedChange = vi.fn();
    render(<ToggleControl label="SMS мэдэгдэл" checked={false} onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole("switch", { name: "SMS мэдэгдэл" });
    await userEvent.click(toggle);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("disabled үед солигдохгүй", async () => {
    const onCheckedChange = vi.fn();
    render(<ToggleControl label="SMS мэдэгдэл" disabled defaultChecked onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole("switch", { name: "SMS мэдэгдэл" });
    expect(toggle).toBeDisabled();
    await userEvent.click(toggle);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });
});

describe("Toggle", () => {
  it("мөрийн текст нэр, hint тайлбар болно", () => {
    render(
      <Toggle
        label="Анкетын хариу, урилгыг мэдэгдэх"
        hint="Ажил олгогч анкетыг тань үзэх, ярилцлагад урих үед."
        defaultChecked
      />,
    );
    const toggle = screen.getByRole("switch", { name: "Анкетын хариу, урилгыг мэдэгдэх" });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(toggle).toHaveAccessibleDescription("Ажил олгогч анкетыг тань үзэх, ярилцлагад урих үед.");
    expect(toggle.parentElement).toHaveClass("hr-switch");
    expect(screen.getByText("Ажил олгогч анкетыг тань үзэх, ярилцлагад урих үед.")).toHaveClass("hr-hint");
  });

  it("saving: spinner + «Хадгалж байна…»", () => {
    render(<Toggle label="SMS-ээр мэдэгдэл авах" hint="Тайлбар" saving />);
    const toggle = screen.getByRole("switch", { name: "SMS-ээр мэдэгдэл авах" });
    expect(toggle).toHaveAccessibleDescription("Хадгалж байна…");
    const status = screen.getByText("Хадгалж байна…");
    expect(status).toHaveClass("hr-hint", "hr-x-hint-busy");
    expect(status.querySelector(".hr-spinner")).not.toBeNull();
    expect(screen.queryByText("Тайлбар")).toBeNull();
  });

  it("error: hr-error-text, role=alert, тайлбар болно", () => {
    render(<Toggle label="Имэйлээр мэдэгдэл авах" error="Хадгалж чадсангүй. Дахин оролдоно уу." />);
    const toggle = screen.getByRole("switch", { name: "Имэйлээр мэдэгдэл авах" });
    expect(toggle).toHaveAccessibleDescription("Хадгалж чадсангүй. Дахин оролдоно уу.");
    expect(screen.getByRole("alert")).toHaveClass("hr-error-text");
  });

  it("controlled: эх тал onCheckedChange-аар төлөвөө удирдана", async () => {
    function Example() {
      const [on, setOn] = useState(false);
      return <Toggle label="SMS-ээр мэдэгдэл авах" checked={on} onCheckedChange={setOn} />;
    }
    render(<Example />);
    const toggle = screen.getByRole("switch", { name: "SMS-ээр мэдэгдэл авах" });
    expect(toggle).not.toHaveAttribute("aria-describedby");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });
});
