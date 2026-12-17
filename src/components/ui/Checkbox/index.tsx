import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";

export interface CheckboxProps
  extends Omit<ComponentPropsWithRef<"input">, "className" | "style" | "type" | "children"> {
  /** Мөрийн текст (шошго). */
  label: ReactNode;
  /** Шүүлтүүрийн илэрцийн тоо (`hr-count`, `muted`, мөрийн баруун талд). */
  count?: number;
}

/**
 * Native checkbox (`label.hr-check`, `accent-color: brand`), мөрийн өндөр 44px.
 * 0 илэрцтэй шүүлтүүрийн сонголтыг `disabled` болгоно: шошгонд `is-disabled`.
 * Бүлгийн алдаатай үед `aria-invalid`-ийг өөрөө дамжуулна (CheckboxGroup `error`).
 */
export function Checkbox({ label, count, disabled, ...inputProps }: CheckboxProps) {
  return (
    <label className={cx("hr-check", disabled && "is-disabled")}>
      <input {...inputProps} type="checkbox" disabled={disabled} />
      {label}
      {count != null && (
        <>
          {" "}
          <span className="hr-count">{count}</span>
        </>
      )}
    </label>
  );
}

export interface CheckboxGroupProps {
  /** Бүлгийн нэр (`legend.hr-label`). */
  legend: ReactNode;
  /** Legend-ийг зөвхөн дэлгэц уншигчид үлдээх (`hr-sr`). */
  hideLegend?: boolean;
  /** Бүлгийн доорх алдаа (`hr-error-text`), fieldset-ийн `aria-describedby`. */
  error?: ReactNode;
  children: ReactNode;
}

/** Олон сонголттой бүлэг: `fieldset.hr-fieldset` + `legend`, алдаа бүлгийн доор. */
export function CheckboxGroup({ legend, hideLegend, error, children }: CheckboxGroupProps) {
  const errorId = useId();
  const hasError = error != null && error !== false && error !== "";

  return (
    <fieldset className="hr-fieldset" aria-describedby={hasError ? errorId : undefined}>
      <legend className={hideLegend ? "hr-sr" : "hr-label"}>{legend}</legend>
      {children}
      {hasError && (
        <span className="hr-error-text" id={errorId}>
          <Icon icon={CircleAlert} size={14} />
          {error}
        </span>
      )}
    </fieldset>
  );
}
