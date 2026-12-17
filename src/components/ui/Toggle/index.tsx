"use client";

import { useId, useState, type ComponentPropsWithRef, type MouseEvent, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";

interface CheckedStateProps {
  /** Controlled төлөв. */
  checked?: boolean;
  /** Uncontrolled анхны төлөв. */
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

type NativeButtonProps = Omit<
  ComponentPropsWithRef<"button">,
  "className" | "style" | "children" | "type" | "role" | "aria-checked" | "aria-label" | "value" | "defaultValue"
>;

export interface ToggleControlProps extends NativeButtonProps, CheckedStateProps {
  /** Харагдах мөргүй үед нэр (`aria-label`). Харагдах текст байвал `aria-labelledby` өгнө. */
  label?: string;
}

/**
 * Зөвхөн унтраалга: `button.hr-toggle` `role="switch"` `aria-checked`. Харагдах 44×26, товших талбай 44px.
 * Мөртэй хэрэглээнд `Toggle`-ийг ашигла.
 */
export function ToggleControl({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  onClick,
  ...rest
}: ToggleControlProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const on = isControlled ? checked : uncontrolled;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const next = !on;
    if (!isControlled) setUncontrolled(next);
    onCheckedChange?.(next);
  }

  return (
    <button
      {...rest}
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="hr-toggle"
      onClick={handleClick}
    />
  );
}

export interface ToggleProps
  extends Omit<NativeButtonProps, "aria-labelledby" | "aria-describedby">,
    CheckedStateProps {
  /** Мөрийн харагдах текст: унтраалгын нэр (`aria-labelledby`). */
  label: ReactNode;
  /** Мөрийн тайлбар (`hr-hint`), унтраалгын `aria-describedby`. */
  hint?: ReactNode;
  /** Серверт хадгалж байна: тайлбарын мөрөнд spinner + «Хадгалж байна…». */
  saving?: boolean;
  savingText?: string;
  /** Хадгалж чадаагүй (`hr-error-text`). Өмнөх төлөв рүү буцаахыг дуудаж буй тал (controlled) хийнэ. */
  error?: ReactNode;
}

/**
 * Шууд хэрэгжих тохиргооны мөр (`hr-switch`): зүүн талд текст, тайлбар, баруун талд унтраалга.
 * Хадгалах товч шаардах тохиргоонд Checkbox ашигла.
 */
export function Toggle({ label, hint, saving = false, savingText = "Хадгалж байна…", error, ...controlProps }: ToggleProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const messageId = `${id}-message`;
  const hasError = error != null && error !== false && error !== "";
  const hasHint = hint != null && hint !== false && hint !== "";

  let message: ReactNode = null;
  if (saving) {
    message = (
      <div className="hr-hint hr-x-hint-busy" id={messageId}>
        <Spinner />
        {savingText}
      </div>
    );
  } else if (hasError) {
    message = (
      <div className="hr-error-text" id={messageId} role="alert">
        <Icon icon={CircleAlert} size={14} />
        {error}
      </div>
    );
  } else if (hasHint) {
    message = (
      <div className="hr-hint" id={messageId}>
        {hint}
      </div>
    );
  }

  return (
    <div className="hr-switch">
      <div>
        <div className="hr-x-toggle-label" id={labelId}>
          {label}
        </div>
        {message}
      </div>
      <ToggleControl {...controlProps} aria-labelledby={labelId} aria-describedby={message ? messageId : undefined} />
    </div>
  );
}
