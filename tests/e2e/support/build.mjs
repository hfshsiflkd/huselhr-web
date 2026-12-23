/** `npm run e2e:build`: staging тохиргоотой production build, E2E-ийн огноогоор (shift-date.cjs). */
import { spawnSync } from "node:child_process";
import { copyFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const result = spawnSync(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "build"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_ENV: "staging", NODE_OPTIONS: "--require ./tests/e2e/support/shift-date.cjs" },
});
if (result.status === 0) copyFileSync(path.join(root, ".next/BUILD_ID"), path.join(root, ".next/E2E_BUILD_ID"));
process.exit(result.status ?? 1);
