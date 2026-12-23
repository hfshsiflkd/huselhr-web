/**
 * API-ийн алдааг маягт руу: 400 `fields` → талбар бүрийн доор, 409 → тохирох талбар, бусад нь маягтын дээд мэдэгдэл.
 */
import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/lib/api/errors";

export type FormFailure =
  /** Талбарын алдааг тавьсан (дээд мэдэгдэл хэрэггүй). */
  | { kind: "fields" }
  /** Нэвтрэх шаардлагатай (401). */
  | { kind: "auth" }
  /** Сүлжээ, сервер: «Илгээж чадсангүй». */
  | { kind: "failed"; message: string | null };

export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldNames: readonly FieldPath<T>[],
  /** 409 Conflict-ийг аль талбарт харуулах (жишээ нь регистр давхардсан). */
  conflictField?: FieldPath<T>,
  /** API-ийн нэр маягтынхаас өөр бол: `{ salary: "salaryMin" }`. */
  aliases: Partial<Record<string, FieldPath<T>>> = {},
): FormFailure {
  if (!(error instanceof ApiError)) return { kind: "failed", message: null };
  if (error.status === 401) return { kind: "auth" };
  if (error.status === 409 && conflictField) {
    setError(conflictField, { type: "server", message: error.message }, { shouldFocus: true });
    return { kind: "fields" };
  }
  if (error.status === 400) {
    const messages = new Map(Object.entries(error.fields).map(([name, message]) => [aliases[name] ?? name, message]));
    const known = fieldNames.filter((name) => typeof messages.get(name) === "string");
    known.forEach((name, index) => setError(name, { type: "server", message: messages.get(name) }, { shouldFocus: index === 0 }));
    if (known.length > 0) return { kind: "fields" };
    return { kind: "failed", message: error.message };
  }
  return { kind: "failed", message: null };
}
