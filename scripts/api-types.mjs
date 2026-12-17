// contracts/openapi.yaml → src/lib/api/schema.d.ts (openapi-typescript).
//   node scripts/api-types.mjs          үүсгэнэ (npm run api:types)
//   node scripts/api-types.mjs --check  хуучирсан бол алдаа (npm run api:check, CI)
import { readFileSync, writeFileSync } from "node:fs";
import openapiTS, { astToString, COMMENT_HEADER } from "openapi-typescript";

const SOURCE = new URL("../contracts/openapi.yaml", import.meta.url);
const TARGET = "src/lib/api/schema.d.ts";
const check = process.argv.includes("--check");

const ast = await openapiTS(SOURCE, { rootTypes: true, rootTypesNoSchemaPrefix: true });
const generated = COMMENT_HEADER + astToString(ast);
const normalize = (text) => text.replace(/\r\n/g, "\n");

if (check) {
  let current = "";
  try {
    current = readFileSync(TARGET, "utf8");
  } catch {
    // файл байхгүй
  }
  if (normalize(current) !== normalize(generated)) {
    console.error(`✗ ${TARGET} гэрээнээс хуучирсан. \`npm run api:types\` ажиллуулаад commit хийнэ үү.`);
    process.exit(1);
  }
  console.log(`✓ ${TARGET} гэрээтэй таарч байна.`);
} else {
  writeFileSync(TARGET, generated);
  console.log(`✓ ${TARGET} үүслээ.`);
}
