/**
 * Backend гэрээг биелүүлж байгааг шалгана (docs/GO-LIVE.md). Бүлэг live болгохын өмнө ажиллуулна.
 *
 *   npm run api:smoke -- --base=https://api.example/v1 --groups=jobs,taxonomies
 *
 *   --base    Backend-ийн үндсэн хаяг (`API_BASE_URL`-тэй ижил).
 *   --groups  Бүлэг, таслалаар. Анхдагч: бүгд. Нэрс: contracts/openapi.yaml-ийн tag.
 *   --write   Бичих endpoint-ийг ч дуудна. Өгөгдөл ӨӨРЧЛӨГДӨНӨ: зөвхөн туршилтын орчинд.
 *
 * Session шаардах endpoint-д туршилтын хэрэглэгчийн cookie-г орчны хувьсагчаар өгнө (командын мөрөнд бичихгүй):
 * API_SMOKE_SEEKER_COOKIE, API_SMOKE_EMPLOYER_COOKIE, API_SMOKE_ADMIN_COOKIE («hr_session=…»).
 * Cookie байхгүй бол тухайн endpoint 401 буцааж байгааг л шалгана.
 *
 * Хариу бүр гэрээнд бичигдсэн статус, схемтэй таарна. Хариуны агуулгыг хэвлэхгүй (хувийн мэдээлэл).
 */
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { openapi, responseProblem, type Json, type ReceivedResponse } from "./contract.ts";

const TIMEOUT_MS = 10_000;

/** Гадагш нөлөөтэй эсвэл туршилтын session-ийг дуусгадаг тул `--write`-д ч дуудахгүй. */
const NEVER: Record<string, string> = {
  "POST /auth/otp/request": "жинхэнэ SMS илгээнэ",
  "POST /auth/otp/verify": "SMS код хэрэгтэй",
  "POST /auth/logout": "туршилтын session дуусна",
  "POST /me/profile/deletion-code": "жинхэнэ SMS илгээнэ",
  "DELETE /me/profile": "бүртгэл устгана",
};

/** `{id}`-ийн утгыг авах жагсаалт. Backend-ийн id-г урьдчилан мэдэх боломжгүй. */
const IDS: { prefix: string; list: string; pick: (item: Json) => unknown }[] = [
  { prefix: "/jobs/{id}", list: "/jobs", pick: (job) => job.id },
  { prefix: "/companies/{slug}", list: "/companies/featured", pick: (company) => company.slug },
  { prefix: "/me/saved/{jobId}", list: "/jobs", pick: (job) => job.id },
  { prefix: "/me/follows/{companyId}", list: "/companies/featured", pick: (company) => company.id },
  { prefix: "/me/applications/{id}", list: "/me/applications", pick: (item) => item.id },
  { prefix: "/me/alerts/{id}", list: "/me/alerts", pick: (item) => item.id },
  { prefix: "/me/offers/{id}", list: "/me/offers", pick: (item) => item.id },
  { prefix: "/employer/jobs/{id}", list: "/employer/jobs", pick: (item) => item.id },
  { prefix: "/employer/applications/{id}", list: "/employer/applications", pick: (item) => item.id },
  { prefix: "/employer/candidates/{id}", list: "/employer/candidates", pick: (item) => item.id },
  { prefix: "/admin/orgs/{id}", list: "/admin/queue?type=org_verification", pick: (item) => item.targetId },
  { prefix: "/admin/jobs/{id}", list: "/admin/queue?type=job_review", pick: (item) => item.targetId },
  { prefix: "/admin/reports/{id}", list: "/admin/queue?type=report", pick: (item) => item.targetId },
  { prefix: "/admin/special-requests/{id}", list: "/admin/queue?type=special_request", pick: (item) => item.targetId },
  { prefix: "/admin/messages/{id}", list: "/admin/messages", pick: (item) => item.id },
];

/** Амжилтын биш ч зөв хариу: CV нь зөвхөн холбоо барих эрхтэй үед, файл байгаа бол татагдана. */
const ALSO_OK: Record<string, number[]> = { "GET /employer/candidates/{id}/cv": [403, 404] };

const METHODS = ["get", "post", "put", "patch", "delete"];
interface Operation {
  method: string;
  path: string;
  group: string;
  id: string;
  session: boolean;
}

const operations: Operation[] = Object.entries(openapi.paths).flatMap(([path, item]) =>
  METHODS.filter((method) => method in item).map((method) => {
    const operation = item[method] as { operationId: string; tags: string[]; security?: Json[] };
    const security = operation.security ?? (openapi.security as Json[]);
    return { method: method.toUpperCase(), path, group: operation.tags[0], id: operation.operationId, session: security.length > 0 && !security.some((option) => Object.keys(option).length === 0) };
  }),
);
const allGroups = [...new Set(operations.map((operation) => operation.group))];

const { values: args } = parseArgs({ options: { base: { type: "string" }, groups: { type: "string" }, write: { type: "boolean", default: false } } });
const groups = !args.groups || args.groups === "*" ? allGroups : args.groups.split(",").map((name) => name.trim());
const unknown = groups.filter((name) => !allGroups.includes(name));
if (!args.base || !URL.canParse(args.base) || unknown.length > 0) {
  console.error(unknown.length > 0 ? `Үл мэдэгдэх бүлэг: ${unknown.join(", ")}. Боломжит: ${allGroups.join(", ")}` : "--base=<URL> заавал. Жишээ: npm run api:smoke -- --base=http://localhost:4010 --groups=jobs");
  process.exit(2);
}
const base = args.base.replace(/\/+$/, "");

type Role = "SEEKER" | "EMPLOYER" | "ADMIN";
const roleOf = (path: string): Role => (path.startsWith("/admin") ? "ADMIN" : path.startsWith("/employer/") ? "EMPLOYER" : "SEEKER");
const cookieOf = (path: string) => process.env[`API_SMOKE_${roleOf(path)}_COOKIE`];

async function send(method: string, path: string, body?: unknown): Promise<ReceivedResponse> {
  const cookie = cookieOf(path);
  const multipart = body instanceof FormData;
  const response = await fetch(base + path, {
    method,
    headers: { accept: "application/json, */*", ...(cookie && { cookie }), ...(body !== undefined && !multipart && { "content-type": "application/json" }) },
    body: multipart ? body : body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const text = await response.text();
  const type = response.headers.get("content-type")?.split(";")[0].trim() ?? "";
  let data: unknown;
  if (text && type === "application/json") data = JSON.parse(text);
  return { status: response.status, type, data, empty: !text };
}

const lists = new Map<string, Promise<ReceivedResponse>>();
/** `{id}`-г жагсаалтын эхний мөрөөс орлуулна. Жагсаалт хоосон бол null. */
async function resolvePath(template: string): Promise<string | null> {
  const source = IDS.find(({ prefix }) => template === prefix || template.startsWith(prefix + "/"));
  if (!source) return template.includes("{") ? null : template;
  if (!lists.has(source.list)) lists.set(source.list, send("GET", source.list));
  const { data } = await lists.get(source.list)!;
  const items = Array.isArray(data) ? data : (data as { items?: Json[] } | undefined)?.items;
  const value = items?.[0] && source.pick(items[0]);
  return value ? template.replace(/\{\w+\}/, encodeURIComponent(String(value))) : null;
}

/** Бичих хүсэлтийн бие: contracts/examples-ийн жишээ. Файл байршуулахад жижиг файл. */
function requestBody({ id }: Operation): unknown {
  if (id === "uploadCv" || id === "uploadEmployerLogo") {
    const form = new FormData();
    const pdf = new File(["%PDF-1.4\n%%EOF\n"], "smoke.pdf", { type: "application/pdf" });
    const svg = new File(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/>'], "smoke.svg", { type: "image/svg+xml" });
    form.append("file", id === "uploadCv" ? pdf : svg);
    return form;
  }
  const example = JSON.parse(readFileSync(`contracts/examples/${id}.json`, "utf8")) as { request?: { value: unknown } };
  return example.request?.value;
}

type Outcome = { mark: "✓" | "✗" | "–"; note: string };

async function check(operation: Operation): Promise<Outcome> {
  const name = `${operation.method} ${operation.path}`;
  const write = operation.method !== "GET";
  if (write && !args.write) return { mark: "–", note: "бичих (--write)" };
  if (NEVER[name]) return { mark: "–", note: NEVER[name] };
  const guest = operation.session && !cookieOf(operation.path);
  try {
    // Эрхгүй хүсэлтэд id хэрэггүй: backend эхлээд session шалгана.
    const path = guest ? operation.path.replace(/\{\w+\}/g, "0") : await resolvePath(operation.path);
    if (!path) return { mark: "–", note: "жагсаалт хоосон тул id алга" };
    const started = performance.now();
    const response = await send(operation.method, path, write ? requestBody(operation) : undefined);
    const time = `${response.status}, ${Math.round(performance.now() - started)} мс`;
    const problem = responseProblem(operation.method, operation.path, response);
    if (problem) return { mark: "✗", note: `${time}: ${problem}` };
    if (guest) return response.status === 401 ? { mark: "✓", note: `${time} (cookie өгөөгүй: зөвхөн 401-ийг шалгав)` } : { mark: "✗", note: `${time}: session-гүй хүсэлтэд 401 байх ёстой` };
    // Бичих жишээ backend-ийн өгөгдөлтэй зөрчилдөж болно (409, 422): гэрээнд бичигдсэн алдаа бол зөв.
    const ok = response.status < 300 || ALSO_OK[name]?.includes(response.status) || (write && [400, 404, 409, 422].includes(response.status));
    return { mark: ok ? "✓" : "✗", note: time };
  } catch (error) {
    const cause = error instanceof Error ? ((error.cause as Error | undefined)?.message ?? error.message) : String(error);
    return { mark: "✗", note: cause };
  }
}

if (args.write) console.warn("⚠ --write: өгөгдөл өөрчлөгдөнө. Зөвхөн туршилтын орчинд ажиллуулна.\n");
const totals = { "✓": 0, "✗": 0, "–": 0 };
for (const group of groups) {
  console.log(group);
  // Унших нь эхэлж, бичих нь дараа: устгасан мөрийг дараа нь уншихгүй.
  const selected = operations.filter((operation) => operation.group === group).sort((a, b) => Number(a.method !== "GET") - Number(b.method !== "GET"));
  for (const operation of selected) {
    const { mark, note } = await check(operation);
    totals[mark]++;
    if (mark !== "–" || args.write) console.log(`  ${mark} ${operation.method.padEnd(6)} ${operation.path}  ${note.replaceAll("\n", "\n      ")}`);
  }
}
console.log(`\n${totals["✓"]} таарсан, ${totals["✗"]} зөрсөн, ${totals["–"]} алгассан.`);
process.exitCode = totals["✗"] > 0 ? 1 : 0;
