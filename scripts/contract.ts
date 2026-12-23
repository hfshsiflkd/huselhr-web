/**
 * `contracts/openapi.yaml`-ийн схемээр хариуг шалгах (Ajv, JSON Schema 2020-12). Mock-ийн тест
 * (`src/mocks/__tests__/contract-helpers.ts`) ба `npm run api:smoke` хуваалцана. Node, Vitest хоёуланд ажиллана.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import Ajv2020Import from "ajv/dist/2020.js";
import addFormatsImport from "ajv-formats";
import YAML from "yaml";

export type Json = Record<string, unknown>;

/** CommonJS багцын default export-ыг Node, Vitest өөрөөр өгдөг. */
const interop = <T>(module: T): T => ((module as { default?: T }).default ?? module) as T;
const Ajv2020 = interop(Ajv2020Import);
const addFormats = interop(addFormatsImport);

export const openapi = YAML.parse(readFileSync(path.resolve(process.cwd(), "contracts/openapi.yaml"), "utf8")) as Json & {
  paths: Record<string, Record<string, Json>>;
};

const SCHEMA_ID = "https://huselhr.test/openapi.json";
const ajv = new Ajv2020({ strict: false, allErrors: true, validateSchema: false });
addFormats(ajv);
ajv.addSchema({ ...openapi, $id: SCHEMA_ID });

const escape = (segment: string) => segment.replace(/~/g, "~0").replace(/\//g, "~1");

function resolvePointer(pointer: string): unknown {
  return pointer
    .split("/")
    .slice(1)
    .reduce<unknown>((node, raw) => (node as Json | undefined)?.[raw.replace(/~1/g, "/").replace(/~0/g, "~")], openapi);
}

/** Гэрээнд бичигдсэн хариуны JSON Pointer (status → `4XX` → `default`). */
function responsePointer(method: string, templatePath: string, status: number): { pointer: string; json: boolean; types: string[] } | null {
  const base = `/paths/${escape(templatePath)}/${method.toLowerCase()}/responses`;
  const responses = resolvePointer(base) as Json | undefined;
  if (!responses) return null;
  const key = [String(status), `${String(status)[0]}XX`, "default"].find((candidate) => candidate in responses);
  if (!key) return null;
  let pointer = `${base}/${key}`;
  const ref = (responses[key] as Json).$ref;
  if (typeof ref === "string") pointer = ref.slice(1);
  const response = resolvePointer(pointer) as Json;
  const content = response.content as Json | undefined;
  return content?.["application/json"] ? { pointer: `${pointer}/content/application~1json/schema`, json: true, types: [] } : { pointer, json: false, types: Object.keys(content ?? {}) };
}

export interface ReceivedResponse {
  status: number;
  /** `content-type`, параметргүй. */
  type: string;
  /** JSON бол задалсан утга. */
  data: unknown;
  empty: boolean;
}

/** Хариу гэрээнд таарвал null, үгүй бол тайлбар. Тайлбарт өгөгдлийн утга орохгүй (хувийн мэдээлэл). */
export function responseProblem(method: string, templatePath: string, { status, type, data, empty }: ReceivedResponse): string | null {
  const spec = responsePointer(method, templatePath, status);
  if (!spec) return `${status} статус гэрээнд бичигдээгүй`;
  if (!spec.json) return empty || spec.types.includes(type) ? null : `бие хоосон эсвэл ${spec.types.join(", ") || "—"} байх ёстой (${type || "төрөлгүй"})`;
  if (type !== "application/json") return `application/json биш (${type || "төрөлгүй"})`;
  const validate = ajv.getSchema(`${SCHEMA_ID}#${spec.pointer}`);
  if (!validate) return `схем олдсонгүй ${spec.pointer}`;
  return validate(data) ? null : ajv.errorsText(validate.errors, { separator: "\n", dataVar: "" });
}
