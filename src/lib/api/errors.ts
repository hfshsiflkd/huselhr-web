/**
 * API алдааг нэг хэлбэрт (`ApiError`) хувиргах цорын ганц газар. Гэрээ: `Error { code, message, fields? }`.
 * UI нь `message` (монгол), `fields` (маягтын талбар бүрийн алдаа)-ыг шууд харуулна. Техникийн текст гаргахгүй.
 */

export const API_ERROR_CODES = [
  "VALIDATION_FAILED",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "METHOD_NOT_ALLOWED",
  "CONFLICT",
  "RATE_LIMITED",
  "OTP_INVALID",
  "OTP_EXPIRED",
  "OTP_LOCKED",
  "OTP_RESEND_TOO_SOON",
  "UPSTREAM_TIMEOUT",
  "UPSTREAM_UNAVAILABLE",
  "MAINTENANCE",
  "NETWORK",
  "INTERNAL",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export interface ApiErrorBody {
  code: string;
  message: string;
  fields?: Record<string, string>;
  [extra: string]: unknown;
}

/** Код бүрийн анхдагч монгол мессеж (хариунд message байхгүй үед). */
export const DEFAULT_MESSAGES: Record<ApiErrorCode, string> = {
  VALIDATION_FAILED: "Маягтад алдаа байна. Тэмдэглэсэн талбаруудыг засна уу.",
  UNAUTHORIZED: "Нэвтэрнэ үү.",
  FORBIDDEN: "Энэ үйлдлийг хийх эрх байхгүй.",
  NOT_FOUND: "Олдсонгүй.",
  METHOD_NOT_ALLOWED: "Энэ үйлдлийг дэмжихгүй.",
  CONFLICT: "Өөрчлөлт хадгалагдсангүй. Хуудсаа шинэчлээд дахин оролдоно уу.",
  RATE_LIMITED: "Хэт олон оролдлого. Түр хүлээгээд дахин оролдоно уу.",
  OTP_INVALID: "Код буруу байна.",
  OTP_EXPIRED: "Кодын хугацаа дууссан. Шинэ код авна уу.",
  OTP_LOCKED: "Олон удаа буруу оруулсан тул түр хаагдлаа.",
  OTP_RESEND_TOO_SOON: "Код дахин авах хугацаа болоогүй байна.",
  UPSTREAM_TIMEOUT: "Сервер хариу өгөхгүй байна. Дахин оролдоно уу.",
  UPSTREAM_UNAVAILABLE: "Систем түр саатлаа. Дахин оролдоно уу.",
  MAINTENANCE: "Засвар үйлчилгээ хийгдэж байна. Түр хүлээгээд дахин оролдоно уу.",
  NETWORK: "Интернэт холболтоо шалгаад дахин оролдоно уу.",
  INTERNAL: "Систем түр саатлаа. Дахин оролдоно уу.",
};

const STATUS_CODES: Record<number, ApiErrorCode> = {
  400: "VALIDATION_FAILED",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  405: "METHOD_NOT_ALLOWED",
  409: "CONFLICT",
  422: "VALIDATION_FAILED",
  429: "RATE_LIMITED",
  502: "UPSTREAM_UNAVAILABLE",
  503: "UPSTREAM_UNAVAILABLE",
  504: "UPSTREAM_TIMEOUT",
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fields: Readonly<Record<string, string>>;
  /** Гэрээний нэмэлт талбарууд (OTP: attemptsLeft, lockedUntil, resendIn …). */
  readonly details: Readonly<Record<string, unknown>>;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code;
    this.fields = body.fields ?? {};
    const { code: _code, message: _message, fields: _fields, ...details } = body;
    this.details = details;
  }

  is(code: ApiErrorCode): boolean {
    return this.code === code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function codeForStatus(status: number): ApiErrorCode {
  return STATUS_CODES[status] ?? (status >= 500 ? "INTERNAL" : "VALIDATION_FAILED");
}

/** Хариуны статус ба биеэс (JSON байж ч, байхгүй ч болно) ApiError үүсгэнэ. */
export function toApiError(status: number, body: unknown): ApiError {
  if (body instanceof ApiError) return body;
  const fallback = codeForStatus(status);
  if (isRecord(body) && typeof body.code === "string") {
    const known = (API_ERROR_CODES as readonly string[]).includes(body.code) ? (body.code as ApiErrorCode) : fallback;
    const fields = isRecord(body.fields)
      ? Object.fromEntries(Object.entries(body.fields).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
      : undefined;
    return new ApiError(status, {
      ...body,
      code: body.code,
      message: typeof body.message === "string" && body.message ? body.message : DEFAULT_MESSAGES[known],
      fields,
    });
  }
  return new ApiError(status, { code: fallback, message: DEFAULT_MESSAGES[fallback] });
}

/** fetch-ийн сүлжээний алдаа (холболт тасарсан, timeout) → ApiError. */
export function networkError(cause: unknown): ApiError {
  const timeout = cause instanceof DOMException && (cause.name === "TimeoutError" || cause.name === "AbortError");
  const code: ApiErrorCode = timeout ? "UPSTREAM_TIMEOUT" : "NETWORK";
  return new ApiError(timeout ? 504 : 0, { code, message: DEFAULT_MESSAGES[code] });
}

/** Mock ба BFF-ийн алдааны хариу. */
export function errorResponse(status: number, code: ApiErrorCode, message?: string, extra?: Omit<ApiErrorBody, "code" | "message">): Response {
  const body: ApiErrorBody = { code, message: message ?? DEFAULT_MESSAGES[code], ...extra };
  return Response.json(body, { status });
}

interface ApiResult<D> {
  data?: D;
  error?: unknown;
  response: Response;
}

/**
 * openapi-fetch-ийн `{ data, error, response }`-ийг задлана: амжилттай бол `data`, үгүй бол ApiError шиднэ.
 * Сүлжээний алдааг ч энд хувиргана (client.ts, server.ts, queries/ бүгд үүгээр дамжина).
 */
export async function unwrap<D>(request: Promise<ApiResult<D>>): Promise<D> {
  let result: ApiResult<D>;
  try {
    result = await request;
  } catch (cause) {
    throw cause instanceof ApiError ? cause : networkError(cause);
  }
  if (result.error !== undefined || !result.response.ok) throw toApiError(result.response.status, result.error);
  return result.data as D;
}

/** Үйлдлийн дараах алдааны текст. `field` өгвөл тухайн талбарын алдаа түрүүлнэ. */
export function errorText(error: unknown, field?: string): string {
  if (!(error instanceof ApiError)) return "Алдаа гарлаа. Дахин оролдоно уу.";
  return (field && error.fields[field]) || error.message;
}
