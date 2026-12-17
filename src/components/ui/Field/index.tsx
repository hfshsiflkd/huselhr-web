import { useId, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";

/** Удирдлага (input, select, textarea …) дээр тавих a11y шинж чанарууд. */
export interface FieldControlProps {
  id: string;
  /** Нэр нь зөвхөн `hr-label`: label доторх hint, алдааны текст нэрэнд орохгүй. */
  "aria-labelledby": string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
}

/** Input, Select, Textarea-ийн шошго, тайлбар, алдааны нийтлэг props. */
export interface FieldProps {
  /** Үргэлж харагдах шошго (placeholder шошгыг орлохгүй). */
  label: ReactNode;
  /** Туслах текст (`hr-hint`). Алдаа байвал алдааг харуулна. */
  hint?: ReactNode;
  /** Алдааны текст: юу буруу, яаж засах («Утасны дугаар 8 оронтой байна.»). */
  error?: ReactNode;
  /** Заавал биш талбар: шошгонд «(заавал биш)». */
  optional?: boolean;
  /** Заавал бөглөх талбар: удирдлагад `required`. Харагдах тэмдэггүй (design-ийн дагуу). */
  required?: boolean;
  /** Шалгаж буй төлөв: талбарын баруун талд spinner. */
  busy?: boolean;
}

interface FieldRootProps extends FieldProps {
  /** Удирдлагыг a11y шинж чанартай нь зурна. */
  children: (control: FieldControlProps) => ReactNode;
}

/**
 * `<label class="hr-field">` → `hr-label`, удирдлага, `hr-hint` эсвэл `hr-error-text`.
 * `aria-describedby`, `aria-invalid`-ийг автоматаар холбоно.
 */
export function Field({ label, hint, error, optional, required, busy, children }: FieldRootProps) {
  const id = useId();
  const controlId = `${id}-control`;
  const labelId = `${id}-label`;
  const messageId = `${id}-message`;
  const hasError = error != null && error !== false && error !== "";
  const hasHint = !hasError && hint != null && hint !== false && hint !== "";

  const control = children({
    id: controlId,
    "aria-labelledby": labelId,
    "aria-describedby": hasError || hasHint ? messageId : undefined,
    "aria-invalid": hasError ? true : undefined,
    required: required || undefined,
  });

  return (
    <label className="hr-field" htmlFor={controlId}>
      <span className="hr-label" id={labelId}>
        {label}
        {optional && (
          <>
            {" "}
            <span className="hr-opt">(заавал биш)</span>
          </>
        )}
      </span>
      {busy ? (
        <span className="hr-x-control">
          {control}
          <Spinner />
        </span>
      ) : (
        control
      )}
      {hasError && (
        <span className="hr-error-text" id={messageId}>
          <Icon icon={CircleAlert} size={14} />
          {error}
        </span>
      )}
      {hasHint && (
        <span className="hr-hint" id={messageId}>
          {hint}
        </span>
      )}
    </label>
  );
}
