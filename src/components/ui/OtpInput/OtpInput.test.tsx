import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { authConfig } from "@/config/auth";
import { OtpInput, OtpResend, formatCountdown } from ".";

describe("OtpInput", () => {
  it("ганц талбар: one-time-code, numeric, maxlength = length", () => {
    render(<OtpInput length={4} />);
    const input = screen.getByRole("textbox", { name: "Нэг удаагийн код" });
    expect(input).toHaveClass("hr-input", "hr-otp");
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input).toHaveAttribute("maxlength", "4");
    expect(input.closest("label")).toHaveClass("hr-field");
  });

  it("кодын уртыг auth тохиргооноос авч, hint-ийг тайлбар болгоно", () => {
    const hint = `SMS-ээр ирсэн ${authConfig.otp.codeLength} оронтой код`;
    render(<OtpInput hint={hint} />);
    const input = screen.getByRole("textbox", { name: "Нэг удаагийн код" });
    expect(input).toHaveAttribute("maxlength", String(authConfig.otp.codeLength));
    expect(input).toHaveAccessibleDescription(hint);
  });

  it("зөвхөн цифр үлдэнэ (uncontrolled)", async () => {
    render(<OtpInput />);
    const input = screen.getByRole("textbox", { name: "Нэг удаагийн код" });
    await userEvent.type(input, "48a2-9");
    expect(input).toHaveValue("4829");
  });

  it("controlled: onChange цэвэр утга авна, буулгахад зай хасагдана", async () => {
    const seen: string[] = [];
    function Example() {
      const [code, setCode] = useState("");
      return (
        <OtpInput
          value={code}
          onChange={(event) => {
            seen.push(event.currentTarget.value);
            setCode(event.currentTarget.value);
          }}
        />
      );
    }
    render(<Example />);
    const input = screen.getByRole("textbox", { name: "Нэг удаагийн код" });
    await userEvent.click(input);
    await userEvent.paste("482 913");
    expect(input).toHaveValue("482913");
    expect(seen.at(-1)).toBe("482913");
  });

  it("алдаа: aria-invalid + тайлбар; disabled", () => {
    const { rerender } = render(<OtpInput error="Код буруу байна. 4 оролдлого үлдлээ." />);
    const input = screen.getByRole("textbox", { name: "Нэг удаагийн код" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Код буруу байна. 4 оролдлого үлдлээ.");
    rerender(<OtpInput disabled />);
    expect(screen.getByRole("textbox", { name: "Нэг удаагийн код" })).toBeDisabled();
  });
});

describe("OtpResend", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("formatCountdown", () => {
    expect(formatCountdown(59)).toBe("0:59");
    expect(formatCountdown(60)).toBe("1:00");
    expect(formatCountdown(125)).toBe("2:05");
  });

  it("тоолуур дуустал товч идэвхгүй, дараа нь дахин илгээж тоолуур дахин эхэлнэ", () => {
    vi.useFakeTimers();
    const onResend = vi.fn();
    const { container } = render(<OtpResend seconds={3} onResend={onResend} />);
    const timer = container.querySelector(".hr-otp-timer");
    const button = screen.getByRole("button", { name: "Код дахин авах" });
    expect(button.parentElement).toHaveClass("hr-otp-row");
    expect(button).toHaveClass("hr-link");
    expect(timer).toHaveTextContent("Дахин илгээх 0:03");
    expect(button).toBeDisabled();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(timer).toHaveTextContent("Дахин илгээх 0:02");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(timer).toBeEmptyDOMElement();
    expect(button).toBeEnabled();

    fireEvent.click(button);
    expect(onResend).toHaveBeenCalledOnce();
    expect(timer).toHaveTextContent("Дахин илгээх 0:03");
    expect(button).toBeDisabled();
  });

  it("disabled (түр хаалт) үед тоолуур дууссан ч идэвхгүй", () => {
    render(<OtpResend seconds={0} onResend={() => {}} disabled />);
    expect(screen.getByRole("button", { name: "Код дахин авах" })).toBeDisabled();
  });
});
