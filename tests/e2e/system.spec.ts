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
