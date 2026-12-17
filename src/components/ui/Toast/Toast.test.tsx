import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toast, ToastAboveBar, ToastProvider, ToastRegion, useToast, type ToastOptions } from ".";

function Trigger({ options, label = "Зар хадгалахаа болих" }: { options: ToastOptions; label?: string }) {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast.show(options)}>
      {label}
    </button>
  );
}

function Harness({ options, aboveBar = false }: { options: ToastOptions; aboveBar?: boolean }) {
  return (
    <ToastProvider>
      <Trigger options={options} />
      {aboveBar && <ToastAboveBar />}
      <ToastRegion />
    </ToastProvider>
  );
}

function getToast(text: string) {
  return screen.getByText(text).closest(".hr-toast") as HTMLElement;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Toast (байрлалгүй)", () => {
  it("success: role=status, check дүрс, хаах товч", async () => {
    const onClose = vi.fn();
    render(<Toast text="Анкет илгээгдлээ" onClose={onClose} />);
    const toast = getToast("Анкет илгээгдлээ");
    expect(toast.className).toBe("hr-toast");
    expect(toast).toHaveAttribute("role", "status");
    expect(toast.querySelector("svg")).toHaveClass("lucide-check");
    expect(screen.getByText("Анкет илгээгдлээ")).toHaveClass("hr-toast__text");
    const close = screen.getByRole("button", { name: "Хаах" });
    expect(close).toHaveClass("hr-iconbtn");
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("error + үйлдэл: role=alert, hr-toast--error, hr-toast__action", () => {
    render(
      <Toast
        tone="error"
        text="Хадгалж чадсангүй. Интернэт холболтоо шалгана уу."
        action={{ label: "Дахин оролдох", onClick: () => {} }}
      />,
    );
    const toast = screen.getByRole("alert");
    expect(toast).toHaveClass("hr-toast", "hr-toast--error");
    expect(screen.getByRole("button", { name: "Дахин оролдох" })).toHaveClass("hr-toast__action");
  });
});

describe("ToastProvider + useToast", () => {
  it("show: бүс дотор гарна, «Хаах» дарахад алга болж onClose, фокус товч руу буцна", async () => {
    const onClose = vi.fn();
    render(<Harness options={{ text: "Анкет илгээгдлээ", onClose }} />);
    const trigger = screen.getByRole("button", { name: "Зар хадгалахаа болих" });
    await userEvent.click(trigger);
    const toast = getToast("Анкет илгээгдлээ");
    expect(toast).toHaveAttribute("role", "status");
    expect(toast).toHaveAttribute("aria-live", "off");
    expect(toast.parentElement).toHaveClass("hr-toast-region");
    await userEvent.click(screen.getByRole("button", { name: "Хаах" }));
    expect(screen.queryByText("Анкет илгээгдлээ")).toBeNull();
    expect(onClose).toHaveBeenCalledOnce();
    expect(trigger).toHaveFocus();
  });

  it("error tone: role=alert", async () => {
    render(<Harness options={{ text: "Хадгалж чадсангүй.", tone: "error" }} />);
    await userEvent.click(screen.getByRole("button", { name: "Зар хадгалахаа болих" }));
    expect(screen.getByRole("alert")).toHaveClass("hr-toast--error");
  });

  it("үйлдэл: onClick дуудаж хаагдана, onClose дуудахгүй", async () => {
    const onUndo = vi.fn();
    const onClose = vi.fn();
    render(
      <Harness
        options={{ text: "Зарыг хадгаласнаас хаслаа", action: { label: "Буцаах", onClick: onUndo }, onClose }}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Зар хадгалахаа болих" }));
    await userEvent.click(screen.getByRole("button", { name: "Буцаах" }));
    expect(onUndo).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByText("Зарыг хадгаласнаас хаслаа")).toBeNull();
  });

  it("toast доторх фокустай Esc дарахад хаагдана", async () => {
    render(<Harness options={{ text: "Анкет илгээгдлээ" }} />);
    await userEvent.click(screen.getByRole("button", { name: "Зар хадгалахаа болих" }));
    screen.getByRole("button", { name: "Хаах" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText("Анкет илгээгдлээ")).toBeNull();
  });

  it("10 секундээс өмнө алга болохгүй, дараа нь алга болно", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onClose = vi.fn();
    render(<Harness options={{ text: "Анкет илгээгдлээ", duration: 3000, onClose }} />);
    await user.click(screen.getByRole("button", { name: "Зар хадгалахаа болих" }));
    act(() => {
      vi.advanceTimersByTime(9_900);
    });
    expect(screen.getByText("Анкет илгээгдлээ")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByText("Анкет илгээгдлээ")).toBeNull();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("хулгана toast дээр байхад тоолуур зогсоно", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Harness options={{ text: "Анкет илгээгдлээ" }} />);
    await user.click(screen.getByRole("button", { name: "Зар хадгалахаа болих" }));
    const region = screen.getByRole("region", { name: "Мэдэгдэл (F8)" });
    fireEvent.pointerMove(region);
    act(() => {
      vi.advanceTimersByTime(20_000);
    });
    expect(screen.getByText("Анкет илгээгдлээ")).toBeInTheDocument();
    fireEvent.pointerLeave(region);
    act(() => {
      vi.advanceTimersByTime(10_100);
    });
    expect(screen.queryByText("Анкет илгээгдлээ")).toBeNull();
  });

  it("нэг зэрэг 1 toast: шинэ нь хуучныг сольж, хуучных onClose", async () => {
    const first = vi.fn();
    function Two() {
      const toast = useToast();
      return (
        <>
          <button type="button" onClick={() => toast.show({ text: "Нэгдүгээр", onClose: first })}>
            A
          </button>
          <button type="button" onClick={() => toast.show({ text: "Хоёрдугаар" })}>
            B
          </button>
        </>
      );
    }
    const { container } = render(
      <ToastProvider>
        <Two />
        <ToastRegion />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "A" }));
    await userEvent.click(screen.getByRole("button", { name: "B" }));
    expect(container.ownerDocument.querySelectorAll(".hr-toast")).toHaveLength(1);
    expect(screen.getByText("Хоёрдугаар")).toBeInTheDocument();
    expect(first).toHaveBeenCalledOnce();
  });

  it("ToastAboveBar: бүс hr-toast-region--above-bar", () => {
    render(<Harness options={{ text: "Зар хадгалагдлаа" }} aboveBar />);
    expect(screen.getByRole("region", { name: "Мэдэгдэл (F8)" }).querySelector(".hr-toast-region")).toHaveClass(
      "hr-toast-region--above-bar",
    );
  });

  it("useToast нь Provider-гүй бол алдаа", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Trigger options={{ text: "x" }} />)).toThrow();
  });
});
