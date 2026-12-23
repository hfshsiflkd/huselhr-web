/** Mock-ийн файл: multipart унших, шалгах; татах файлын жишээ (PDF). */
import { formatMegabytes, uploadLimits, type UploadKind } from "@/config/uploads";
import { assertNoFieldErrors, validationFailed, type MockContext } from "./http";

/** `file` талбарыг уншиж, өргөтгөл ба хэмжээг `src/config/uploads.ts`-ээр шалгана. */
export async function readUpload(ctx: MockContext, kind: UploadKind): Promise<{ file: File; format: string }> {
  const limit = uploadLimits[kind];
  let file: FormDataEntryValue | null = null;
  try {
    file = (await ctx.request.formData()).get("file");
  } catch {
    file = null;
  }
  if (!file || typeof file === "string") throw validationFailed({ file: "Файлаа сонгоно уу." });
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const formats: readonly string[] = limit.formats;
  const fields: Record<string, string> = {};
  if (!formats.includes(extension)) fields.file = `Зөвхөн ${formats.map((f) => f.toUpperCase()).join(", ")} файл байршуулна.`;
  else if (file.size > limit.maxBytes) fields.file = `Файлын хэмжээ ${formatMegabytes(limit.maxBytes)}-аас ихгүй байна (${formatMegabytes(file.size)}).`;
  assertNoFieldErrors(fields);
  return { file, format: extension };
}

/** Нэг хуудастай хамгийн бага PDF. Зөвхөн ASCII (фонт суулгадаггүй): mock гэдэг нь илэрхий. */
export function mockPdf(line: string): string {
  const stream = `BT /F1 14 Tf 56 780 Td (${line.replace(/[^\x20-\x7e]|[()\\]/g, "")}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const offset = body.length;
    body += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xref = body.length;
  const rows = offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  return `${body}xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${rows}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}

/** Татах файлын хариу. `fileName`-д хувийн мэдээлэл оруулахгүй. */
export function download(body: string, contentType: string, fileName: string): Response {
  return new Response(body, { headers: { "content-type": contentType, "content-disposition": `attachment; filename="${fileName}"` } });
}

/** CSV (UTF-8 BOM, Excel кирилл танина). `=`, `+`, `-`, `@`-аар эхэлсэн нүдийг томьёо болгохгүй. */
export function toCsv(rows: (string | number | null)[][]): string {
  const cell = (value: string | number | null) => {
    const text = value === null ? "" : typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",") + "\r\n").join("");
}
