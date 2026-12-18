/**
 * Файл байршуулах хязгаар. UI (FileUpload-ийн тайлбар, алдаа) ба mock шалгалт хоёулаа эндээс уншина.
 * Логоны хэмжээ: дизайн системийн CompanyLogo README-ийн 2MB (Emp-Org artboard-ын «1MB»-ээс давуу, D-005).
 */
const MB = 1024 * 1024;

export const uploadLimits = {
  logo: {
    maxBytes: 2 * MB,
    /** «PNG, JPG, SVG · 2MB хүртэл · дөрвөлжин» */
    formats: ["png", "jpg", "svg"],
    mimeTypes: ["image/png", "image/jpeg", "image/svg+xml"],
  },
  cv: {
    maxBytes: 5 * MB,
    formats: ["pdf", "doc", "docx"],
    mimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  },
} as const;

export type UploadKind = keyof typeof uploadLimits;

/** `2097152` → «2MB», `7549747` → «7.2MB» (FileUpload-ийн алдааны текстэд). */
export function formatMegabytes(bytes: number): string {
  const value = bytes / MB;
  return `${Number.isInteger(value) ? value : value.toFixed(1)}MB`;
}

/** «PNG, JPG, SVG · 2MB хүртэл» */
export function uploadHint(kind: UploadKind): string {
  const limit = uploadLimits[kind];
  return `${limit.formats.map((f) => f.toUpperCase()).join(", ")} · ${formatMegabytes(limit.maxBytes)} хүртэл`;
}

export function cvValidationError(file: Pick<File, "name" | "size" | "type">) {
  const limit = uploadLimits.cv;
  const ext = limit.formats.findIndex((value) => file.name.toLowerCase().endsWith("." + value));
  if (ext < 0 || (file.type && file.type !== limit.mimeTypes[ext]))
    return "Файлын төрөл тохирохгүй байна. " + uploadHint("cv");
  if (!file.size || file.size > limit.maxBytes) return "Файлын хэмжээ тохирохгүй байна. " + uploadHint("cv");
}
