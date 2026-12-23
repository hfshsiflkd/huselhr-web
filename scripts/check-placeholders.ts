/**
 * Кодонд үлдсэн `[БАЙГУУЛЛАГЫН НЭР]` мэтийн орлуулагчийг олно (`npm run check:placeholders`, `npm run build`-ийн эхэнд).
 *
 *   src/config      Бодит утга ирэхийг хүлээж буй орлуулагч. NEXT_PUBLIC_ENV=production бол алдаа (build зогсоно),
 *                   бусад орчинд анхааруулга.
 *   бусад src       Үргэлж алдаа: орлуулагч зөвхөн src/config-д байна, ингэснээр утга ирэхэд нэг газар солино.
 *
 * Тайлбар (comment), mock, тест, `src/app/dev`, үүсгэсэн төрлийн файлыг тооцохгүй.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import nextEnv from "@next/env";
import ts from "typescript";

/** Том үсгээр, дор хаяж нэг кирилл үсэгтэй. Латин үг ч орж болно: `[FACEBOOK ХАЯГ]`. */
const PLACEHOLDER = /\[(?=[^\]]*[А-ЯӨҮЁ])[A-ZА-ЯӨҮЁ][A-ZА-ЯӨҮЁ0-9 .,:…-]*\]/g;

// `next build`-тэй ижил .env файлууд.
nextEnv.loadEnvConfig(process.cwd(), false, { info: () => {}, error: console.error });
const production = process.env.NEXT_PUBLIC_ENV === "production";

const found: { where: string; text: string; config: boolean }[] = [];
for (const entry of readdirSync("src", { recursive: true, encoding: "utf8" })) {
  const name = entry.replaceAll(path.sep, "/");
  if (!/\.tsx?$/.test(name) || /\.test\.|\.d\.ts$|^mocks\/|^app\/dev\//.test(name)) continue;
  const source = ts.createSourceFile(name, readFileSync(path.join("src", name), "utf8"), ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      for (const [text] of node.text.matchAll(PLACEHOLDER)) found.push({ where: `src/${name}:${line}`, text, config: name.startsWith("config/") });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

const list = (items: typeof found) => items.map((item) => `  ${item.where}  ${item.text}`).join("\n");
const misplaced = found.filter((item) => !item.config);
const pending = found.filter((item) => item.config);

if (misplaced.length > 0) console.error(`✗ Орлуулагчийг src/config-д шилжүүлнэ үү:\n${list(misplaced)}`);
if (pending.length > 0) {
  const text = `Бодит утга хүлээж буй ${pending.length} орлуулагч:\n${list(pending)}`;
  if (production) console.error(`✗ NEXT_PUBLIC_ENV=production. ${text}`);
  else console.warn(`⚠ ${text}\n  Production build эдгээртэй бол зогсоно (docs/GO-LIVE.md).`);
}
if (found.length === 0) console.log("✓ Орлуулагч үлдээгүй.");
process.exitCode = misplaced.length > 0 || (production && pending.length > 0) ? 1 : 0;
