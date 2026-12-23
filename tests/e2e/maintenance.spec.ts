import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./support/test";

test.describe("засварын горим", () => {
  test.use({ serverEnv: { MAINTENANCE_MODE: "1", MAINTENANCE_WINDOW: "2026-12-20T02:00:00+08:00/2026-12-20T04:00:00+08:00" } });

  test("бүх хуудас Sys-Maintenance, API нь JSON, хоёулаа 503", async ({ page }) => {
    for (const url of ["/", "/jobs/1001", "/employers", "/me", "/admin", "/baihgui-huudas"]) {
      const response = await page.goto(url);
      expect(response?.status(), url).toBe(503);
      expect(Number(response?.headers()["retry-after"]), url).toBeGreaterThan(0);
      await expect(page.getByRole("heading", { level: 1, name: "Засвар үйлчилгээ хийгдэж байна" })).toBeVisible();
      await expect(page.getByRole("main").getByText("Сайт 2026.12.20 · 02:00–04:00 цагт түр ажиллахгүй. Тав тухгүй байдал үүсгэсэнд уучлаарай.")).toBeVisible();
      await expect(page.getByRole("contentinfo")).toHaveCount(0);
    }
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);

    const api = await page.request.get("/api/v1/jobs");
    expect(api.status()).toBe(503);
    expect(await api.json()).toMatchObject({ code: "MAINTENANCE", message: expect.stringContaining("Засвар") });
    for (const file of ["/brand/logo-huselhr.png", "/icon.png", "/robots.txt"]) expect((await page.request.get(file)).status(), file).toBe(200);
  });
});

test("горим унтраалттай үед засварын хуудас 404", async ({ page }) => {
  expect((await page.goto("/maintenance"))?.status()).toBe(404);
  await expect(page.getByText("Алдааны код: 404")).toBeVisible();
});
