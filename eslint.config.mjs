import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // `const { userId: _userId, ...rest } = row` хэлбэрээр талбар хасахыг зөвшөөрнө.
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }],
    },
  },
  {
    // Үлдсэн console.log хувийн мэдээлэл алдаж болно (AGENTS.md). Зөвхөн mock-ийн хоёр мөр тодорхой зөвшөөрөлтэй.
    files: ["src/**"],
    ignores: ["src/**/*.test.*"],
    rules: { "no-console": "error" },
  },
  {
    // Playwright fixture-ийн `use` нь React hook биш.
    files: ["tests/e2e/**"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "playwright-report/**",
    "test-results/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // openapi-typescript-ээр үүсгэсэн (npm run api:types).
    "src/lib/api/schema.d.ts",
  ]),
]);

export default eslintConfig;
