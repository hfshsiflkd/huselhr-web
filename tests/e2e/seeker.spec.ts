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
