import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { LIVE } from "./support/contract-proxy";
import { expect, test } from "./support/test";

test("live горим: бүлэг бүр backend-ээс (E2E_LIVE=1)", async ({ page, login }) => {
  test.skip(!LIVE, "Mock горимд хамаарахгүй");
  await login("employer");
  for (const path of ["/taxonomies", "/jobs", "/companies/featured", "/me", "/employer/org", "/employer/jobs", "/employer/applications", "/employer/candidates", "/employer/stats"]) {
    const response = await page.request.get("/api/v1" + path);
    expect([path, response.status(), response.headers()["x-hr-source"]]).toEqual([path, 200, "live"]);
  }
});

test("live горим: api:smoke ажиллаж буй backend дээр алдаагүй", async ({ contract, context, login }) => {
  test.skip(!contract, "Mock горимд хамаарахгүй");
  const env: NodeJS.ProcessEnv = { ...process.env };
  for (const role of ["seeker", "employer", "admin"] as const) {
    await context.clearCookies({ name: "hr_session" });
    await login(role);
    const session = (await context.cookies()).find(({ name }) => name === "hr_session")!;
    env[`API_SMOKE_${role.toUpperCase()}_COOKIE`] = `${session.name}=${session.value}`;
  }
  const args = ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/api-smoke.ts", `--base=${contract!.url}`];
  // Зөрүүтэй бол скрипт алдааны кодоор гарна. Аль endpoint болох нь stdout-д.
  const { stdout } = await promisify(execFile)(process.execPath, args, { env }).catch((error: { stdout: string }) => error);
  expect(stdout).toContain(" 0 зөрсөн");
});
