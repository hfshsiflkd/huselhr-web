"use client";

import { useState, type ChangeEvent, type ComponentPropsWithRef, type ReactNode } from "react";
import { Field, type FieldProps } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";

/** Автоматаар хадгалах тэмдэглэлийн төлөв (Textarea README «Ачаалж буй»). */
export type TextareaSaveStatus = "saving" | "saved";

export interface TextareaProps
  extends Omit<FieldProps, "busy">,
    Omit<ComponentPropsWithRef<"textarea">, "className" | "style" | "id" | "required" | "aria-invalid"> {
  /**
   * Тэмдэгтийн хязгаар. Өгвөл hint-д «0 / 500» тоолуур гарна (hint байвал «… · 0 / 500»).
   */
  maxLength?: number;
  /** hint-ийн байранд: `saving` → spinner + «Хадгалж байна…», `saved` → «Хадгалагдлаа». Алдаа давуу. */
  saveStatus?: TextareaSaveStatus;
  savingText?: string;
  savedText?: string;
}

function isPresent(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
}

/**
 * Олон мөр текст (`hr-textarea`), шошготой. Хамгийн бага өндөр 104px, босоо чиглэлд сунгана.
 * Жагсаалт болох талбарт hint-ээр «Мөр бүрт нэг …» гэж хэлнэ.
 */
export function Textarea({
  label,
  hint,
  error,
  optional,
  required,
  maxLength,
  saveStatus,
  savingText = "Хадгалж байна…",
  savedText = "Хадгалагдлаа",
  value,
  defaultValue,
  onChange,
  ...textareaProps
}: TextareaProps) {
  const [uncontrolledLength, setUncontrolledLength] = useState(() => String(defaultValue ?? "").length);
  const length = value !== undefined ? String(value).length : uncontrolledLength;

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (value === undefined) setUncontrolledLength(event.currentTarget.value.length);
    onChange?.(event);
  }

  let message: ReactNode = hint;
  if (saveStatus === "saving") {
    message = (
      <span className="hr-x-hint-busy hr-x-save">
        <Spinner />
        {savingText}
      </span>
    );
  } else if (saveStatus === "saved") {
    message = <span className="hr-x-save">{savedText}</span>;
  } else if (maxLength !== undefined) {
    const counter = `${length} / ${maxLength}`;
    message = isPresent(hint) ? (
      <>
        {hint} · {counter}
      </>
    ) : (
      counter
    );
  }

  return (
    <Field label={label} hint={message} error={error} optional={optional} required={required}>
      {(control) => (
        <textarea
          {...textareaProps}
          {...control}
          className="hr-textarea"
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
        />
      )}
    </Field>
  );
}
