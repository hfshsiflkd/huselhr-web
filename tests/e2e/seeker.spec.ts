import path from "node:path";
import { expect, open, PERSONAL, settled, test, toast } from "./support/test";

test.beforeEach(({ login }) => login("seeker"));

test("анкет засах, CV оруулах", async ({ page }) => {
  await open(page, "/me/anket");
  const name = page.getByRole("textbox", { name: "Овог, нэр" });
  const email = page.getByRole("textbox", { name: "Имэйл" });
  // Хэсэг бүр өөрийн «Хадгалах» товчтой.
  for (const [field, value] of [[name, PERSONAL.name], [email, PERSONAL.email]] as const) {
    await field.fill(value);
    const saved = page.waitForResponse((response) => response.request().method() === "PATCH" && response.url().endsWith("/me/profile"));
    await page.locator("section", { has: field }).last().getByRole("button", { name: "Хадгалах" }).click();
    expect((await saved).ok()).toBe(true);
  }
  await expect(toast(page, "Мэдээллийг хадгаллаа")).toBeVisible();

  await page.locator("input[type=file]").setInputFiles(path.join(__dirname, "fixtures/cv.pdf"));
  await expect(page.getByText("cv.pdf")).toBeVisible();

  await page.reload();
  await settled(page);
  await expect(email).toHaveValue(PERSONAL.email);
  await expect(name).toHaveValue(PERSONAL.name);
  await expect(page.getByText("cv.pdf")).toBeVisible();
});

test("зар хадгалах, хасах, буцаах", async ({ page }) => {
  await open(page, "/");
  const save = page.locator(".hr-job", { has: page.locator('a[href^="/jobs/1002-"]') }).getByRole("button", { name: "Зар хадгалах" });
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await save.click();
  await expect(toast(page, "Зарыг хадгаллаа")).toBeVisible();

  await open(page, "/me/saved");
  const row = page.locator(".hr-job", { has: page.locator('a[href^="/jobs/1002-"]') });
  await row.getByRole("button", { name: "Зар хадгалах" }).click();
  await expect(row).toHaveCount(0);
  await page.getByRole("button", { name: "Буцаах" }).click();
  await expect(row).toBeVisible();

  await row.getByRole("button", { name: "Зар хадгалах" }).click();
  await expect(row).toHaveCount(0);
  await page.getByText("Зарыг хадгаласнаас хаслаа").locator("xpath=ancestor-or-self::*[.//button][1]").getByRole("button", { name: /Хаах/ }).click();
  await page.reload();
  await settled(page);
  await expect(page.getByRole("heading", { level: 1, name: "Хадгалсан зар" })).toBeVisible();
  await expect(row).toHaveCount(0);
});

test("жагсаалт ирэхээс өмнө дарсан ч хадгалсан зар хасагдана", async ({ page }) => {
  const list = Promise.withResolvers<void>();
  await page.route(/\/api\/v1\/me\/saved\?.*pageSize=50/, async (route) => list.promise.then(() => route.continue()));
  const asked = page.waitForRequest(/\/api\/v1\/me\/saved\?.*pageSize=50/);
  await open(page, "/me/saved");
  await asked;
  const rows = page.locator("main .hr-job");
  const before = await rows.count();
  const save = rows.first().getByRole("button", { name: "Зар хадгалах" });
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await save.click();
  await expect(rows).toHaveCount(before - 1);
  await expect(toast(page, "Зарыг хадгаласнаас хаслаа")).toBeVisible();
  list.resolve();
  await expect(rows).toHaveCount(before - 1);
});

test("удаан сүлжээнд дарсан «Зар хадгалах» алдагдахгүй", async ({ page }) => {
  const session = Promise.withResolvers<void>();
  const list = Promise.withResolvers<void>();
  await page.route(/\/api\/v1\/me$/, async (route) => session.promise.then(() => route.continue()));
  await page.route(/\/api\/v1\/me\/saved\?/, async (route) => list.promise.then(() => route.continue()));
  const writes: string[] = [];
  page.on("request", (request) => request.method() === "PUT" && writes.push(request.url()));

  const asked = page.waitForRequest(/\/api\/v1\/me$/);
  await page.goto("/");
  await asked;
  const save = page.locator(".hr-job", { has: page.locator('a[href^="/jobs/1002-"]') }).getByRole("button", { name: "Зар хадгалах" });
  await save.click();
  await expect(save).toHaveAttribute("aria-busy", "true");
  await expect(page.getByRole("dialog"), "нэвтэрсэн хүнээс нэвтрэхийг асуухгүй").toHaveCount(0);

  const listed = page.waitForRequest(/\/api\/v1\/me\/saved\?/);
  session.resolve();
  await listed;
  await expect(save).toHaveAttribute("aria-busy", "true");
  await save.click();
  expect(writes, "жагсаалт ирэхээс өмнө хадгалахгүй").toEqual([]);

  list.resolve();
  await expect(toast(page, "Зарыг хадгаллаа")).toBeVisible();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await expect(save).not.toHaveAttribute("aria-busy", "true");
  expect(writes).toHaveLength(1);
  await page.reload();
  await expect(save).toHaveAttribute("aria-pressed", "true");
});

test("«Цааш үзэх»-ээр гарсан зарыг хадгална", async ({ page, isMobile }) => {
  test.skip(!isMobile, "утасны жагсаалт");
  await open(page, "/");
  const jobs = page.locator("main .hr-job");
  const before = await jobs.count();
  await page.getByRole("button", { name: /Цааш үзэх/ }).click();
  await expect(jobs).not.toHaveCount(before);
  const save = jobs.nth(before).getByRole("button", { name: "Зар хадгалах" });
  await save.click();
  await expect(toast(page, "Зарыг хадгаллаа")).toBeVisible();
  await expect(save).toHaveAttribute("aria-pressed", "true");
});

test("саналаас татгалзах", async ({ page }) => {
  await open(page, "/me/offers");
  const offer = page.getByRole("article").filter({ has: page.getByRole("button", { name: "Татгалзах" }) }).first();
  await offer.getByRole("button", { name: "Татгалзах" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Саналаас татгалзах уу?" });
  await confirm.getByRole("radio").first().check();
  await confirm.getByRole("button", { name: "Татгалзах" }).click();
  await expect(toast(page, "Саналаас татгалзлаа")).toBeVisible();
  await expect(page.getByRole("button", { name: "Татгалзах" })).toHaveCount(0);
});
