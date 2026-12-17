"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import { Field, type FieldProps } from "@/components/ui/Field";

/*
 * Кодын урт, хүчинтэй хугацаа, дахин илгээх тоолуур, оролдлогын тоо нь backend-ийн тохиргоо
 * (src/config/auth.ts). Энд тоо бичихгүй: props-оор авна.
 */

export interface OtpInputProps
  extends Omit<FieldProps, "busy" | "label">,
    Omit<
      ComponentPropsWithRef<"input">,
      | "className"
      | "style"
      | "id"
      | "required"
      | "aria-invalid"
      | "type"
      | "inputMode"
      | "autoComplete"
      | "maxLength"
      | "children"
    > {
  /** Харагдах шошго. */
  label?: ReactNode;
  /** Кодын орон (`maxlength`). auth тохиргооноос дамжуулна. */
  length?: number;
}

function digitsOnly(text: string, length: number) {
  return text.replace(/\D/g, "").slice(0, length);
}

/** Controlled/uncontrolled аль алинд нь React-ийн onChange-ийг өдөөж утга оноох. */
function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Нэг удаагийн кодын ганц талбар (`hr-input hr-otp`): `autocomplete="one-time-code"`, `inputmode="numeric"`,
 * зөвхөн цифр (буулгахад зай, зураасыг хасна). Буруу код, хугацаа дууссан бол `error`; шалгах үед `readOnly`.
 */
export function OtpInput({
  label = "Нэг удаагийн код",
  hint,
  error,
  optional,
  required,
  length = 6,
  onChange,
  onPaste,
  ...inputProps
}: OtpInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const clean = digitsOnly(input.value, length);
    if (clean !== input.value) input.value = clean;
    onChange?.(event);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    onPaste?.(event);
    if (event.defaultPrevented) return;
    const pasted = event.clipboardData.getData("text");
    const digits = pasted.replace(/\D/g, "");
    if (digits === pasted) return;
    // «482 913» мэт текстийг maxlength таслахаас өмнө цифр болгоно.
    event.preventDefault();
    const input = event.currentTarget;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    setInputValue(input, digitsOnly(input.value.slice(0, start) + digits + input.value.slice(end), length));
  }

  return (
    <Field label={label} hint={hint} error={error} optional={optional} required={required}>
      {(control) => (
        <input
          {...inputProps}
          {...control}
          className="hr-input hr-otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          onChange={handleChange}
          onPaste={handlePaste}
        />
      )}
    </Field>
  );
}

/** 59 → «0:59», 125 → «2:05». */
export function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export interface OtpResendProps {
  /**
   * Дахин илгээх хүртэлх секунд (auth тохиргооноос). Тоолуур mount болоход эхэлж, «Код дахин авах» дарахад
   * дахин эхэлнэ. Өөр шалтгаанаар дахин эхлүүлэх бол `key` солино.
   */
  seconds: number;
  onResend: () => void;
  /** Тоолуурын өмнөх текст: «Дахин илгээх 0:59». */
  timerText?: string;
  resendText?: string;
  /** Түр хаалтын үед. */
  disabled?: boolean;
}

/** Тоолуур ба «Код дахин авах» мөр (`hr-otp-row`). Тоолуур дуустал товч идэвхгүй. */
export function OtpResend({
  seconds,
  onResend,
  timerText = "Дахин илгээх",
  resendText = "Код дахин авах",
  disabled = false,
}: OtpResendProps) {
  const [remaining, setRemaining] = useState(seconds);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (seconds <= 0) return;
    const deadline = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds, round]);

  function handleResend() {
    onResend();
    setRemaining(seconds);
    setRound((value) => value + 1);
  }

  const counting = remaining > 0;

  return (
    <div className="hr-otp-row">
      <span className="hr-otp-timer">{counting ? `${timerText} ${formatCountdown(remaining)}` : null}</span>
      <button
        type="button"
        className="hr-link hr-x-otp-resend"
        disabled={disabled || counting}
        onClick={handleResend}
      >
        {resendText}
      </button>
    </div>
  );
}
