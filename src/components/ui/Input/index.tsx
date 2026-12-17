import type { ComponentPropsWithRef } from "react";
import { Field, type FieldProps } from "@/components/ui/Field";

export interface InputProps
  extends FieldProps,
    Omit<ComponentPropsWithRef<"input">, "className" | "style" | "id" | "required" | "aria-invalid"> {}

/**
 * Нэг мөр текстийн талбар (`hr-input`), шошго ба тайлбартай.
 * Утсанд `type="tel" inputMode="numeric" autoComplete="tel"` өгнө.
 */
export function Input({ label, hint, error, optional, required, busy, ...inputProps }: InputProps) {
  return (
    <Field label={label} hint={hint} error={error} optional={optional} required={required} busy={busy}>
      {(control) => <input {...inputProps} {...control} className="hr-input" />}
    </Field>
  );
}
