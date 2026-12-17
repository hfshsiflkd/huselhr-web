import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/ui/Icon";

export interface RadioProps
  extends Omit<ComponentPropsWithRef<"input">, "className" | "style" | "type" | "children"> {
  /** Сонголтын текст. `choice` хувилбарт тайлбартай бол тод гарчиг (`<b>`). */
  label: ReactNode;
  /**
   * `check`: энгийн жагсаалт (`hr-check`: ажлын цаг, давтамж).
   * `choice`: тайлбартай сонголтын карт (`hr-choice`: нэвтрэх үүрэг, мэдээлэх шалтгаан).
   */
  variant?: "check" | "choice";
  /** Зөвхөн `choice`: гарчгийн доорх тайлбар (`hr-hint`), radio-ийн `aria-describedby`. */
  description?: ReactNode;
}

/**
 * Native radio. Бүлгийн бүх radio-д ижил `name` өгнө: ↑↓/←→ сонголтыг browser өөрөө солино.
 * Үргэлж RadioGroup дотор хэрэглэнэ.
 */
export function Radio({ label, variant = "check", description, disabled, ...inputProps }: RadioProps) {
  const id = useId();

  if (variant === "choice") {
    const hasDescription = description != null && description !== false && description !== "";
    const titleId = `${id}-title`;
    const descriptionId = `${id}-desc`;
    return (
      <label className="hr-choice">
        <input
          {...inputProps}
          type="radio"
          disabled={disabled}
          aria-labelledby={hasDescription ? titleId : undefined}
          aria-describedby={hasDescription ? descriptionId : undefined}
        />
        {hasDescription ? (
          <span>
            <b id={titleId}>{label}</b>
            <span className="hr-hint" id={descriptionId}>
              {description}
            </span>
          </span>
        ) : (
          <span>{label}</span>
        )}
      </label>
    );
  }

  return (
    <label className={cx("hr-check", disabled && "is-disabled")}>
      <input {...inputProps} type="radio" disabled={disabled} />
      {label}
    </label>
  );
}

export interface RadioGroupProps {
  /** Бүлгийн нэр (`legend.hr-label`), radiogroup-ийн нэр болно. */
  legend: ReactNode;
  /** Legend-ийг зөвхөн дэлгэц уншигчид үлдээх (`hr-sr`). */
  hideLegend?: boolean;
  /** Бүлгийн доорх алдаа: `aria-invalid` + `aria-describedby`. */
  error?: ReactNode;
  /** Заавал сонгох бүлэг (`aria-required`). Radio-д `required` мөн өгнө. */
  required?: boolean;
  /** Radio-ууд. Байрлалыг (жагсаалт, 2 баганатай карт) дуудаж буй тал ороож өгнө. */
  children: ReactNode;
}

/**
 * Нэг сонголттой бүлэг: `fieldset.hr-fieldset` `role="radiogroup"` + `legend`.
 * Сонгох товчийг `aria-pressed`-ээр хийхгүй (WCAG 4.1.2).
 */
export function RadioGroup({ legend, hideLegend, error, required, children }: RadioGroupProps) {
  const id = useId();
  const legendId = `${id}-legend`;
  const errorId = `${id}-error`;
  const hasError = error != null && error !== false && error !== "";

  return (
    <fieldset
      className="hr-fieldset"
      role="radiogroup"
      aria-labelledby={legendId}
      aria-describedby={hasError ? errorId : undefined}
      aria-invalid={hasError || undefined}
      aria-required={required || undefined}
    >
      <legend className={hideLegend ? "hr-sr" : "hr-label"} id={legendId}>
        {legend}
      </legend>
      {children}
      {hasError && (
        <span className="hr-error-text hr-x-radio-error" id={errorId}>
          <Icon icon={CircleAlert} size={14} />
          {error}
        </span>
      )}
    </fieldset>
  );
}
