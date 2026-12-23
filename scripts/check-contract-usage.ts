/**
 * Frontend-ийн API дуудлага ба contracts/openapi.yaml-ийг тулгана (npm run api:usage, CI).
 *
 *   ✗ Дуудсан боловч гэрээнд байхгүй (method + path).
 *   ✗ Гэрээнд байгаа боловч дуудагддаггүй, `x-unused: true` тэмдэггүй. Тэмдэгтэй атлаа дуудагддаг бол мөн алдаа.
 *   ✗ Хаанаас ч хэрэглэдэггүй функц доторх дуудлага: endpoint хэрэгтэй мэт харагдуулдаг үхсэн код.
 *   ✗ docs/BACKEND-HANDOFF.md-ийн хүснэгтэд байхгүй, давхардсан эсвэл гэрээнээс хасагдсан үйлдэл.
 *
 * Mock, тест, `src/app/dev` тооцохгүй.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import YAML from "yaml";

const METHODS = new Set(["GET", "PUT", "POST", "DELETE", "PATCH"]);
/** Path-ыг эхний аргументаар авдаг туслах функцүүд (src/lib/api/client.ts). */
const HELPERS: Record<string, string> = { uploadFile: "POST" };

interface Call {
  operation: string;
  where: string;
  /** Дуудлагыг агуулсан дээд түвшний функцийн нэр. */
  owner?: string;
}

const files = readdirSync("src", { recursive: true, encoding: "utf8" })
  .map((name) => name.replaceAll(path.sep, "/"))
  .filter((name) => /\.tsx?$/.test(name) && !/\.test\.|\.d\.ts$|^mocks\/|^app\/dev\//.test(name));

const calls: Call[] = [];
const mentions = new Map<string, number>();
const problems: string[] = [];

for (const name of files) {
  const source = ts.createSourceFile(name, readFileSync(path.join("src", name), "utf8"), ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node, owner?: string) => {
    if (ts.isIdentifier(node)) mentions.set(node.text, (mentions.get(node.text) ?? 0) + 1);
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const method = ts.isPropertyAccessExpression(callee) && METHODS.has(callee.name.text) ? callee.name.text : ts.isIdentifier(callee) ? HELPERS[callee.text] : undefined;
      const target = node.arguments[0];
      const where = `src/${name}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
      if (method && target && ts.isStringLiteralLike(target)) calls.push({ operation: `${method} ${target.text}`, where, owner });
      // client.ts-ийн туслах функцүүд path-ыг параметрээр авна. Бусад газар path заавал тогтмол.
      else if (method && name !== "lib/api/client.ts") problems.push(`${where}: path тогтмол мөр биш тул гэрээтэй тулгах боломжгүй`);
    }
    ts.forEachChild(node, (child) => visit(child, owner));
  };
  for (const statement of source.statements) visit(statement, ts.isFunctionDeclaration(statement) ? statement.name?.text : undefined);
}

const contract = YAML.parse(readFileSync("contracts/openapi.yaml", "utf8")) as { paths: Record<string, Record<string, { "x-unused"?: boolean }>> };
const operations = new Map<string, { "x-unused"?: boolean }>(
  Object.entries(contract.paths).flatMap(([route, item]) =>
    Object.entries(item)
      .filter(([method]) => METHODS.has(method.toUpperCase()))
      .map(([method, operation]) => [`${method.toUpperCase()} ${route}`, operation] as const),
  ),
);

const used = new Set<string>();
for (const { operation, where, owner } of calls) {
  if (owner && mentions.get(owner) === 1) problems.push(`${where}: \`${owner}\`-г хаанаас ч дууддаггүй (${operation})`);
  else used.add(operation);
  if (!operations.has(operation)) problems.push(`${where}: ${operation} гэрээнд алга`);
}
for (const [operation, spec] of operations) {
  if (!used.has(operation) && !spec["x-unused"]) problems.push(`contracts/openapi.yaml: ${operation} дуудагддаггүй. Хэрэгтэй бол дууд, үгүй бол \`x-unused: true\` тэмдэглэ`);
  if (used.has(operation) && spec["x-unused"]) problems.push(`contracts/openapi.yaml: ${operation} дуудагддаг тул \`x-unused\`-ийг хас`);
}

const HANDOFF = "docs/BACKEND-HANDOFF.md";
const listed = [...readFileSync(HANDOFF, "utf8").matchAll(/^\| `([A-Z]+ \/[^`]*)` \|/gm)].map((match) => match[1]!);
for (const operation of new Set(listed)) {
  if (!operations.has(operation)) problems.push(`${HANDOFF}: ${operation} гэрээнд алга`);
  if (listed.filter((item) => item === operation).length > 1) problems.push(`${HANDOFF}: ${operation} давхардсан`);
}
for (const operation of operations.keys()) if (!listed.includes(operation)) problems.push(`${HANDOFF}: ${operation} хүснэгтэд алга`);

if (problems.length > 0) {
  console.error(problems.map((problem) => `✗ ${problem}`).join("\n"));
  process.exit(1);
}
const unused = [...operations].filter(([, spec]) => spec["x-unused"]).map(([operation]) => operation);
console.log(`✓ ${calls.length} дуудлага, гэрээний ${operations.size} үйлдлийн ${used.size}-ийг хэрэглэж байна.${unused.length ? ` x-unused: ${unused.join(", ")}` : ""}`);
