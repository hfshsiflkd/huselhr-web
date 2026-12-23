import { expect, open, settled, test, toast } from "./support/test";

test.beforeEach(({ viewport }) => test.skip((viewport?.width ?? 0) < 1100, "Админ самбар зөвхөн desktop"));

test("зар засуулахаар буцаахад ажил олгогчид шалтгаан харагдана", async ({ page, login }) => {
  const reason = "Цалингийн хэмжээг тодруулна уу";
  await login("admin");
  await open(page, "/admin/jobs?id=1010");
  await page.getByRole("button", { name: "Засуулахаар буцаах" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Зарыг засуулахаар буцаах уу?" });
  await dialog.getByRole("button", { name: "Буцаах" }).click();
  await expect(dialog.getByText("Буцаах шалтгаанаа бичнэ үү.")).toBeVisible();
  await dialog.getByRole("textbox", { name: /шалтгаан/i }).fill(reason);
  await dialog.getByRole("button", { name: "Буцаах" }).click();
  await expect(toast(page, "Зарыг засуулахаар буцаалаа.")).toBeVisible();

  await login("employer");
  await open(page, "/employer/jobs");
  await expect(page.locator("main:visible")).toContainText(reason);
  expect((await page.goto("/admin/jobs"))?.status()).toBe(404);
});

test("байгууллага баталгаажуулах", async ({ page, login }) => {
  await login("admin");
  await open(page, "/admin/orgs");
  const checks = page.locator("main:visible").getByRole("group", { name: "Шалгах жагсаалт" }).getByRole("checkbox");
  await expect(checks).toHaveCount(3);
  for (const box of await checks.all()) await box.check();
  await page.getByRole("button", { name: "Баталгаажуулах", exact: true }).click();
  await page.getByRole("alertdialog", { name: "Байгууллагыг баталгаажуулах уу?" }).getByRole("button", { name: "Баталгаажуулах" }).click();
  await expect(toast(page, "Байгууллагыг баталгаажууллаа.")).toBeVisible();
  await open(page, "/admin/orgs?status=verified");
  await settled(page);
  await expect(page.locator("main:visible")).toContainText("Баталгаажсан");
});
