/**
 * Lighthouse CI (`npm run e2e:build && npm run lighthouse`): утасны горим, хуудас бүрийг 3 удаа хэмжиж медианаар шалгана.
 * Нэвтэрсэн хуудсанд session cookie-г `extraHeaders`-ээр өгнө. Тайлан `.lighthouseci/`-д.
 *
 * SEO хэмжихгүй: production биш орчин `noindex` толгойтой (next.config.ts) тул оноо зориуд бага гарна.
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, readFileSync, rmSync } from "node:fs";
import { chromium } from "@playwright/test";
import { assertE2eBuild, OTP_CODE, startServer } from "../e2e/support/server.ts";

const RUNS = 3;
const MINIMUM = { performance: 0.9, accessibility: 0.95, "best-practices": 0.95 };
const LABEL = { performance: "Performance", accessibility: "Accessibility", "best-practices": "Best Practices" };
const GUEST = ["/", "/jobs/1001", "/companies/baiguullaga-1", "/login"];
const SIGNED_IN = {
  "/me": { audience: "seeker", phone: "88105523" },
  "/employer": { audience: "employer", registerNumber: "6120457" },
};

/** Хөтчийн хувилбар E2E-тэй ижил, тогтмол. */
const env = { ...process.env, CHROME_PATH: chromium.executablePath() };
const lhci = (...args) => {
  const { status } = spawnSync(process.execPath, ["node_modules/@lhci/cli/src/cli.js", ...args], { stdio: "inherit", env });
  if (status !== 0) throw new Error(`lhci ${args[0]}: ${status}`);
};

async function session(base, login) {
  const post = async (path, data) => {
    const response = await fetch(base + "/api/v1/auth/otp/" + path, {
      method: "POST",
      headers: { "content-type": "application/json", origin: base },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
    return response;
  };
  await post("request", login);
  const verified = await post("verify", { ...login, code: OTP_CODE });
  return verified.headers.getSetCookie()[0].split(";")[0];
}

assertE2eBuild();
rmSync(".lighthouseci", { recursive: true, force: true });
const server = await startServer();
try {
  const collect = (paths, ...extra) =>
    lhci(
      "collect",
      `--numberOfRuns=${RUNS}`,
      `--settings.onlyCategories=${Object.keys(MINIMUM).join(",")}`,
      // CI-ийн Ubuntu хэрэглэгчийн namespace-ийг хориглодог тул Chrome sandbox-той асдаггүй. Playwright-ын анхдагчтай ижил.
      `--settings.chromeFlags=--headless=new${process.env.CI ? " --no-sandbox" : ""}`,
      ...extra,
      ...paths.map((path) => "--url=" + server.url + path),
    );
  // jobs/[idSlug] каноник хаяг руу шилждэг. Шилжилтийн хугацааг оруулахгүй.
  const job = new URL((await fetch(server.url + GUEST[1])).url).pathname;
  // Хэмжилт event loop-ийг зогсоодог (spawnSync) тул бүх хүсэлтийг өмнө нь хийнэ.
  const signedIn = [];
  for (const [path, login] of Object.entries(SIGNED_IN)) signedIn.push([path, await session(server.url, login)]);
  // Дөнгөж ассан серверийн эхний хүсэлт код ачаалдаг тул удаан: хуудас бүрийг нэг удаа урьдчилан дуудна.
  for (const [path, Cookie] of [...GUEST.map((path) => [path, ""]), ...signedIn]) await (await fetch(server.url + path, { headers: { Cookie } })).text();
  collect(GUEST.with(1, job));
  for (const [path, cookie] of signedIn) collect([path], "--additive", "--settings.extraHeaders=" + JSON.stringify({ Cookie: cookie }));
} finally {
  await server.stop();
}
lhci("upload", "--target=filesystem", "--outputDir=.lighthouseci/report");

const runs = JSON.parse(readFileSync(".lighthouseci/report/manifest.json", "utf8"));
const median = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
const pages = Map.groupBy(runs, ({ url }) => decodeURIComponent(new URL(url).pathname));
const failures = [];
const rows = [...pages].map(([page, list]) => {
  const scores = Object.entries(MINIMUM).map(([category, minimum]) => {
    const score = median(list.map(({ summary }) => summary[category]));
    if (!(score >= minimum)) failures.push(`${page}: ${LABEL[category]} ${Math.round(score * 100)} < ${minimum * 100}`);
    return Math.round(score * 100);
  });
  return `| ${page} | ${scores.join(" | ")} |`;
});
const table = [`| Хуудас | ${Object.values(LABEL).join(" | ")} |`, "| --- | --- | --- | --- |", ...rows].join("\n");
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Lighthouse (утас, ${RUNS} хэмжилтийн медиан)\n\n${table}\n`);
if (pages.size !== GUEST.length + Object.keys(SIGNED_IN).length) failures.push(`Хуудасны тоо зөрсөн: ${pages.size}`);
if (failures.length > 0) {
  console.error("\n" + failures.join("\n"));
  process.exit(1);
}
