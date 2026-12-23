import type { ComponentPropsWithRef, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Field, type FieldProps } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";

export interface SelectProps
  extends FieldProps,
    Omit<
      ComponentPropsWithRef<"select">,
      "className" | "style" | "id" | "required" | "aria-invalid" | "aria-busy" | "multiple" | "size"
    > {
  /**
   * Native `<option>`-ууд. Эхний хоосон сонголт «Сонгоно уу» эсвэл шүүлтүүрт «Бүх …» (`value=""`).
   * 5-аас цөөн сонголттой бол Radio эсвэл Segmented ашигла.
   */
  children?: ReactNode;
  /** `busy` үед харагдах ганц сонголт. */
  loadingText?: string;
}

/**
 * Жагсаалтаас нэгийг сонгох native талбар (`hr-select-wrap` > `hr-select` + `chevron-down`), шошготой.
 * `busy`: сонголтууд серверээс ирж байхад `disabled` + `aria-busy`, «Ачаалж байна…», spinner.
 */
export function Select({
  label,
  hint,
  error,
  optional,
  required,
  busy = false,
  loadingText = "Ачаалж байна…",
  disabled,
  children,
  ...selectProps
}: SelectProps) {
  return (
    <Field label={label} hint={hint} error={error} optional={optional} required={required}>
      {(control) => (
        <span className="hr-select-wrap">
          {busy && <Spinner />}
          {/* `key`: сонголтууд ирэхэд шинээр үүсгэж, маягтын санга (register) хадгалсан утгаа дахин тавина. */}
          <select
            key={busy ? "busy" : "ready"}
            {...selectProps}
            {...control}
            className="hr-select"
            disabled={busy || disabled}
            aria-busy={busy || undefined}
          >
            {busy ? <option>{loadingText}</option> : children}
          </select>
          <Icon icon={ChevronDown} />
        </span>
      )}
    </Field>
  );
}
