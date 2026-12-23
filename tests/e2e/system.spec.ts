import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { startServer } from "./support/server";
import { expect, open, OTP_CODE, PERSONAL, test, toast } from "./support/test";

test("сесс дууссан: дахин нэвтрэхэд үйлдэл үргэлжилнэ", async ({ page, context, login }) => {
  await login("seeker");
  await open(page, "/me/anket");
  await page.getByRole("textbox", { name: "Имэйл" }).fill(PERSONAL.email);
  await context.clearCookies({ name: "hr_session" });
  await page.locator("section", { has: page.getByRole("textbox", { name: "Имэйл" }) }).last().getByRole("button", { name: "Хадгалах" }).click();

  const expired = page.getByRole("alertdialog", { name: "Нэвтрэлтийн хугацаа дууссан" });
  await expired.getByRole("button", { name: "Дахин нэвтрэх" }).click();
  const dialog = page.getByRole("dialog");
  // Эхний дугаарт код авах хугацаа болоогүй тул өөр дугаар (mock ижил горилогч).
  await dialog.getByRole("textbox", { name: "Утасны дугаар" }).fill("88105524");
  await page.keyboard.press("Enter");
  await expect(dialog.getByText("Код илгээлээ", { exact: true })).toBeVisible();
  await dialog.getByRole("textbox").fill(OTP_CODE);
  await page.keyboard.press("Enter");
  await expect(toast(page, "Мэдээллийг хадгаллаа")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Имэйл" })).toHaveValue(PERSONAL.email);
});

test("404", async ({ page }) => {
  for (const url of ["/baihgui-huudas", "/jobs/999999", "/companies/baihgui", "/admin"]) {
    const response = await page.goto(url);
    expect(response?.status(), url).toBe(404);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    // Хуудасны хүрээ (толгой, хөл) давхар зурагдахгүй.
    await expect(page.getByRole("contentinfo"), url).toHaveCount(1);
  }
  await expect(page.getByText("Алдааны код: 404")).toBeVisible();
});

test("самбарын эхний өгөгдөл серверээс, кэшлэгдэхгүй", async ({ page, login }) => {
  expect((await page.request.get("/api/v1/me")).status(), "зочин").toBe(204);
  for (const [role, url] of [["seeker", "/me"], ["employer", "/employer"]] as const) {
    await login(role);
    const response = await page.request.get(url);
    expect(await response.text(), url).toMatch(/<h1[^>]*>Сайн байна уу/);
    expect(response.headers()["cache-control"], url).toContain("no-store");
  }
});

test("үндсэн агуулга хүрээтэйгээ нэг дор, browser дахин зурахгүй (D-018)", async ({ page, login }) => {
  // Hydrate хийхээс өмнөх картуудыг барьж, дараа нь байрандаа эсэхийг харна.
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => Object.assign(window, { serverCards: [...document.querySelectorAll("main .hr-card")] }));
  });
  for (const [role, url] of [[null, "/"], ["seeker", "/me"], ["employer", "/employer"]] as const) {
    if (role) await login(role);
    const html = await (await page.request.get(url)).text();
    // React хожуу ирсэн хэсгийг `<div hidden id="S:…">`-д илгээж, 300 мс хүртэл хойшлуулж харуулдаг.
    expect(html, url).not.toMatch(/<div hidden id="S:/);
    await open(page, url);
    const cards = await page.evaluate(() => (window as unknown as { serverCards: Element[] }).serverCards.map((card) => card.isConnected));
    expect(cards, url).not.toHaveLength(0);
    expect(cards, url).not.toContain(false);
  }
});

test.describe("backend удаан үед (D-018)", () => {
  // Хоёр дахь сервер backend болно. Хайлт, анкетын хариуг 4 секунд саатуулна.
  test.use({
    serverEnv: async ({}, use) => {
      const backend = await startServer();
      const slow = createServer(async (request, response) => {
        const url = new URL(request.url!, backend.url);
        if (url.searchParams.has("q") || url.pathname.endsWith("/me/profile")) await new Promise((resolve) => setTimeout(resolve, 4_000));
        const { cookie = "" } = request.headers;
        const reply = await fetch(url, { headers: { cookie } });
        response.writeHead(reply.status, { "content-type": "application/json" }).end(await reply.text());
      });
      await new Promise<void>((resolve) => slow.listen(0, "127.0.0.1", resolve));
      const { port } = slow.address() as AddressInfo;
      await use({ API_LIVE_ENDPOINTS: "jobs", API_BASE_URL: `http://127.0.0.1:${port}/api/v1` });
      slow.closeAllConnections();
      slow.close();
      await backend.stop();
    },
  });

  test("нүүр: State-Home-Loading, дараа нь жагсаалт", async ({ page }) => {
    await page.goto("/?q=борлуулалт", { waitUntil: "commit" });
    await expect(page.getByRole("heading", { level: 2, name: "Зар ачаалж байна…" })).toBeVisible({ timeout: 3_500 });
    await expect(page.getByRole("heading", { level: 2, name: /^\d+ ажлын зар$/ })).toBeVisible();
  });
});

test("аюулгүй байдлын header", async ({ request }) => {
  for (const url of ["/", "/me", "/baihgui-huudas", "/api/v1/jobs", "/robots.txt"]) {
    const headers = (await request.get(url)).headers();
    expect(headers["content-security-policy"], url).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"], url).not.toContain("unsafe-eval");
    expect(headers["x-content-type-options"], url).toBe("nosniff");
    expect(headers["referrer-policy"], url).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"], url).toContain("camera=()");
    expect(headers["x-powered-by"], url).toBeUndefined();
  }
});

test.describe("backend ажиллахгүй үед", () => {
  test.use({ serverEnv: { API_LIVE_ENDPOINTS: "jobs", API_BASE_URL: "http://127.0.0.1:9/v1" } });

  test("500: монгол тайлбар, дахин оролдох", async ({ page }) => {
    // Статик хуудас `.next`-д хадгалагдаж тестүүдийн дунд хуваалцагддаг тул «404» тестээс өөр дугаар.
    await page.goto("/jobs/888888");
    await expect(page.getByRole("heading", { level: 1, name: "Систем түр саатлаа" })).toBeVisible();
    await expect(page.getByText("Алдааны код: 500")).toBeVisible();
    await expect(page.getByRole("button", { name: "Дахин оролдох" })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/ECONNREFUSED|fetch failed|Error:/);
  });
});

test("офлайн: баннер, хуудас, холбогдмогц үргэлжилнэ", async ({ page, context, login }) => {
  await login("seeker");
  await open(page, "/me");
  await page.waitForTimeout(1_000); // prefetch
  await context.setOffline(true);
  const banner = page.getByText("Интернэт холболт тасарлаа. Холбогдмогц автоматаар үргэлжилнэ.");
  await expect(banner).toBeVisible();
  await page.locator('main:visible a[href="/me/applications"]').locator("visible=true").first().click();
  const main = page.locator("main:visible");
  await expect(main.getByRole("heading", { name: "Интернэт холболт алга" })).toBeVisible();
  await main.getByRole("button", { name: "Дахин оролдох" }).click();
  await expect(toast(page, "Интернэт холболт алга хэвээр байна.")).toBeVisible();

  await context.setOffline(false);
  await expect(main.getByRole("heading", { level: 1, name: "Илгээсэн өргөдөл" })).toBeVisible({ timeout: 15_000 });
  await expect(banner).toBeHidden();
});
