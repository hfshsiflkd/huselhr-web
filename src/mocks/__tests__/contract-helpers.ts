/**
 * Тестийн туслах: mock handler-ийг дуудаж, хариуг contracts/openapi.yaml-ийн схемээр (Ajv, JSON Schema 2020-12)
 * шалгана. Гэрээнд бичигдээгүй статус ч алдаа.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import Ajv2020Import from "ajv/dist/2020";
import addFormatsImport from "ajv-formats";
import YAML from "yaml";
import { authConfig } from "@/config/auth";
import { matchOperation, type HttpMethod } from "@/lib/api/groups";
import { getDb } from "../db";
import { handleMock } from "../handler";

type Json = Record<string, unknown>;

const Ajv2020 = ((Ajv2020Import as unknown as { default?: unknown }).default ?? Ajv2020Import) as typeof Ajv2020Import;
const addFormats = ((addFormatsImport as unknown as { default?: unknown }).default ?? addFormatsImport) as typeof addFormatsImport;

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

export class ContractError extends Error {}

export interface CallResult<T = Json> {
  status: number;
  data: T;
  headers: Headers;
  operation: string;
}

export const covered = new Map<string, Set<number>>();

export interface CallOptions {
  /** JSON бие, эсвэл multipart (`FormData`). */
  body?: unknown;
  cookie?: string;
  /** Гэрээгээр шалгахгүй (500, 405 гэх мэт тусгай тохиолдол). */
  skipContract?: boolean;
}

/** `/api/v1` угтваргүй path-аар mock-ийг дуудаж, гэрээгээр шалгана. */
export async function call<T = Json>(method: HttpMethod, pathAndQuery: string, options: CallOptions = {}): Promise<CallResult<T>> {
  const url = new URL(`http://localhost:3000/api/v1${pathAndQuery}`);
  const headers = new Headers();
  const multipart = options.body instanceof FormData;
  if (options.body !== undefined && !multipart) headers.set("content-type", "application/json");
  if (options.cookie) headers.set("cookie", options.cookie);
  const body = options.body === undefined ? undefined : multipart ? (options.body as FormData) : JSON.stringify(options.body);
  const request = new Request(url, { method, headers, body });
  const apiPath = url.pathname.replace(/^\/api\/v1/, "");
  const response = await handleMock(request, apiPath, { dev: true, delay: false });
  const text = await response.text();
  const type = response.headers.get("content-type")?.split(";")[0] ?? "";
  const data = (text && type === "application/json" ? JSON.parse(text) : text || undefined) as T;
  const match = matchOperation(method, apiPath);
  const operation = match ? `${match.operation.method} ${match.operation.path}` : `${method} ${apiPath}`;
  if (!options.skipContract) {
    if (!match) throw new ContractError(`Гэрээнд байхгүй хаяг: ${operation}`);
    const spec = responsePointer(method, match.operation.path, response.status);
    if (!spec) throw new ContractError(`${operation}: ${response.status} статус гэрээнд бичигдээгүй. Бие: ${text.slice(0, 300)}`);
    if (spec.json) {
      const validate = ajv.getSchema(`${SCHEMA_ID}#${spec.pointer}`);
      if (!validate) throw new ContractError(`${operation}: схем олдсонгүй ${spec.pointer}`);
      if (!validate(data)) {
        throw new ContractError(`${operation} ${response.status}: гэрээнд таарахгүй\n${ajv.errorsText(validate.errors, { separator: "\n" })}\n${text.slice(0, 500)}`);
      }
    } else if (text && !spec.types.includes(type)) {
      throw new ContractError(`${operation} ${response.status}: бие хоосон эсвэл ${spec.types.join(", ") || "—"} байх ёстой (${type})`);
    }
    if (!covered.has(operation)) covered.set(operation, new Set());
    covered.get(operation)!.add(response.status);
  }
  return { status: response.status, data, headers: response.headers, operation };
}

/** Тестэд session үүсгэнэ (OTP-гүй). */
export function loginAs(userId: string): string {
  const token = `test-${userId}`;
  getDb().sessions.set(token, { userId, expiresAt: Date.now() + 86_400_000 });
  return `${authConfig.session.cookieName}=${token}`;
}
