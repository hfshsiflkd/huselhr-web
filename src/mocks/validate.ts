/**
 * Маягтын шалгалт (mock). Алдааг `fields`-д монголоор («юу болсон + яах», content.md) цуглуулна.
 * Design-д бичигдсэн мессежийг үгчлэн ашиглана: «Утасны дугаар 8 оронтой байна.», «Нөхцөлийг зөвшөөрнө үү.»,
 * «Гүйцэтгэх үүргийг бичнэ үү.», «Шалтгаанаа сонгоно уу.». Бусад нь энэ загвараар.
 */
import type { TaxonomyItem } from "@/lib/api/schema";
import { validationFailed } from "./http";

export const MSG = {
  required: "Энэ талбарыг бөглөнө үү.",
  choose: "Сонгоно уу.",
  invalidChoice: "Сонголт буруу байна.",
  phone: "Утасны дугаар 8 оронтой байна.",
  orgRegister: "Регистрийн дугаар 7 оронтой байна.",
  personRegister: "Регистрийн дугаар 2 үсэг, 8 цифрээс бүрдэнэ.",
  email: "Имэйл хаягаа зөв бичнэ үү.",
  consent: "Нөхцөлийг зөвшөөрнө үү.",
  tooLong: (max: number) => `${max} тэмдэгтээс ихгүй бичнэ үү.`,
  dateTime: "Огноо, цагаа зөв оруулна уу.",
} as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Body = Record<string, unknown>;

export function asObject(body: unknown): Body {
  if (body === undefined || body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationFailed({}, "Хүсэлтийн формат буруу байна.");
  }
  return body as Body;
}

const isBlank = (value: unknown) => value === undefined || value === null || (typeof value === "string" && value.trim() === "");

export class FormCheck {
  readonly fields: Record<string, string> = {};

  constructor(readonly body: Body) {}

  private set(name: string, message: string): void {
    this.fields[name] ??= message;
  }

  has(name: string): boolean {
    return !isBlank(this.body[name]);
  }

  text(name: string, opts: { required?: string | boolean; max?: number } = {}): string | null {
    const value = this.body[name];
    if (isBlank(value)) {
      if (opts.required) this.set(name, typeof opts.required === "string" ? opts.required : MSG.required);
      return null;
    }
    if (typeof value !== "string") {
      this.set(name, MSG.required);
      return null;
    }
    const trimmed = value.trim();
    if (opts.max !== undefined && trimmed.length > opts.max) this.set(name, MSG.tooLong(opts.max));
    return trimmed;
  }

  pattern(name: string, regex: RegExp, message: string, required: string | boolean = true): string | null {
    const value = this.text(name, { required: required ? (typeof required === "string" ? required : message) : false });
    if (value !== null && !regex.test(value)) this.set(name, message);
    return value;
  }

  phone(name = "phone"): string | null {
    return this.pattern(name, /^[0-9]{8}$/, MSG.phone);
  }

  email(name = "email", required = true): string | null {
    const value = this.text(name, { required: required ? MSG.email : false, max: 120 });
    if (value !== null && !EMAIL.test(value)) this.set(name, MSG.email);
    return value;
  }

  bool(name: string, opts: { mustBeTrue?: string } = {}): boolean {
    const value = this.body[name];
    if (opts.mustBeTrue && value !== true) this.set(name, opts.mustBeTrue);
    return value === true;
  }

  int(name: string, opts: { required?: string; min?: number; max?: number; message?: string }): number | null {
    const value = this.body[name];
    if (isBlank(value)) {
      if (opts.required) this.set(name, opts.required);
      return null;
    }
    const ok =
      typeof value === "number" &&
      Number.isInteger(value) &&
      (opts.min === undefined || value >= opts.min) &&
      (opts.max === undefined || value <= opts.max);
    if (!ok) {
      this.set(name, opts.message ?? "Тоог зөв оруулна уу.");
      return null;
    }
    return value as number;
  }

  oneOf<T extends string>(name: string, values: readonly T[], required: string | false = MSG.choose): T | null {
    const value = this.body[name];
    if (isBlank(value)) {
      if (required) this.set(name, required);
      return null;
    }
    if (typeof value !== "string" || !(values as readonly string[]).includes(value)) {
      this.set(name, MSG.invalidChoice);
      return null;
    }
    return value as T;
  }

  /** Ангиллын id → `{ id, label }`. */
  tax(name: string, list: readonly TaxonomyItem[], required: string | false = MSG.choose): TaxonomyItem | null {
    const value = this.body[name];
    if (isBlank(value)) {
      if (required) this.set(name, required);
      return null;
    }
    const item = typeof value === "string" ? list.find((entry) => entry.id === value) : undefined;
    if (!item) {
      this.set(name, MSG.invalidChoice);
      return null;
    }
    return item;
  }

  taxList(name: string, list: readonly TaxonomyItem[], required: string | false = false): TaxonomyItem[] {
    const value = this.body[name];
    if (value === undefined || value === null || (Array.isArray(value) && value.length === 0)) {
      if (required) this.set(name, required);
      return [];
    }
    if (!Array.isArray(value)) {
      this.set(name, MSG.invalidChoice);
      return [];
    }
    const items = value.map((id) => list.find((entry) => entry.id === id));
    if (items.some((item) => !item)) {
      this.set(name, MSG.invalidChoice);
      return [];
    }
    return items as TaxonomyItem[];
  }

  stringList(name: string, opts: { required?: string; maxItems?: number; maxLength?: number } = {}): string[] {
    const value = this.body[name];
    const list = Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
      : [];
    if (value !== undefined && value !== null && !Array.isArray(value)) this.set(name, MSG.invalidChoice);
    if (opts.required && list.length === 0) this.set(name, opts.required);
    if (opts.maxItems !== undefined && list.length > opts.maxItems) this.set(name, `${opts.maxItems}-аас ихгүй мөр бичнэ үү.`);
    if (opts.maxLength !== undefined && list.some((item) => item.length > opts.maxLength!)) this.set(name, MSG.tooLong(opts.maxLength));
    return list;
  }

  dateTime(name: string, required: string | false = MSG.dateTime): string | null {
    const value = this.body[name];
    if (isBlank(value)) {
      if (required) this.set(name, required);
      return null;
    }
    if (typeof value !== "string" || Number.isNaN(Date.parse(value)) || !/T\d{2}:\d{2}/.test(value)) {
      this.set(name, MSG.dateTime);
      return null;
    }
    return value;
  }

  error(name: string, message: string): void {
    this.set(name, message);
  }

  /** Алдаа байвал 400 VALIDATION_FAILED шиднэ. */
  done(): void {
    if (Object.keys(this.fields).length > 0) throw validationFailed(this.fields);
  }
}
