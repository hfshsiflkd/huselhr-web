import type { Page } from "@playwright/test";
import { expect, open, PERSONAL, settled, test, toast } from "./support/test";

test.beforeEach(({ login }) => login("employer"));

async function choose(page: Page, ...labels: string[]) {
  for (const label of labels) await page.getByRole("combobox", { name: label }).selectOption({ index: 1 });
}

test("зар оруулах: ноорог → алдаа → илгээх", async ({ page }) => {
  await open(page, "/employer/post");
  const title = page.getByRole("textbox", { name: "Албан тушаалын нэр" });
  await title.fill("Туршилтын борлуулагч");
  await page.getByRole("button", { name: "Ноорог хадгалах" }).click();
  await expect(toast(page, "Ноорог хадгалагдлаа")).toBeVisible();

  await open(page, "/employer/jobs");
  await page.getByRole("link", { name: /Туршилтын борлуулагч/ }).or(page.locator("tr, article, li").filter({ hasText: "Туршилтын борлуулагч" }).getByRole("link")).first().click();
  await expect(page).toHaveURL(/\/employer\/jobs\/[^/]+\/edit$/);
  await settled(page);
  await expect(title).toHaveValue("Туршилтын борлуулагч");

  await page.getByRole("button", { name: "Захиалга илгээх" }).click();
  await expect(page.getByRole("combobox", { name: "Ажил мэргэжил" })).toBeFocused();
  await expect(page.getByRole("combobox", { name: "Ажил мэргэжил" })).toHaveAttribute("aria-invalid", "true");

  await choose(page, "Ажил мэргэжил", "Албан тушаалын түвшин", "Байршил", "Ажилд орох хугацаа", "Ажлын цаг", "7 хоногт ажиллах өдөр", "Ажиллах хэлбэр");
  await page.getByRole("textbox", { name: "Авах хүний тоо" }).fill("2");
  for (const [label, value] of [["Доод цалин, ₮", "1800000"], ["Дээд цалин, ₮", "2500000"]]) await page.getByRole("textbox", { name: label }).fill(value);
  await page.getByRole("textbox", { name: "Гүйцэтгэх үүрэг" }).fill("Харилцагчдаар үйлчлэх");
  await page.getByRole("checkbox", { name: /гэрээний/ }).check();
  await page.getByRole("button", { name: "Захиалга илгээх" }).click();
  await expect(page.getByText("Захиалгыг хүлээн авлаа")).toBeVisible();

  await page.getByRole("link", { name: "Миний зарууд руу" }).click();
  await settled(page);
  await expect(page.locator("main:visible")).toContainText("Туршилтын борлуулагч");
});

test("өргөдлийн шат солих, ярилцлагад урих, тэмдэглэл", async ({ page }) => {
  await open(page, "/employer/applications?job=1001");
  await page.getByRole("button", { name: /^Анкет үзэх/ }).first().click();
  const dialog = page.getByRole("dialog", { name: "Горилогчийн анкет" });
  await dialog.getByRole("textbox", { name: /Дотоод тэмдэглэл/ }).fill(PERSONAL.text);
  await dialog.getByRole("button", { name: "Ярилцлагад урих" }).click();
  const invite = page.getByRole("dialog", { name: /Ярилцлаг/ });
  await invite.getByLabel("Ярилцлагын цаг").fill("2026-12-21T10:00");
  await invite.getByRole("textbox", { name: "Ярилцлагын хаяг" }).fill("[ХАЯГ]");
  await invite.getByRole("button", { name: /Урих|Илгээх|урих/ }).click();
  await expect(toast(page, "Горилогчийг ярилцлагад урилаа")).toBeVisible();
  await expect(dialog.getByRole("radio", { name: "Ярилцлага" }).or(dialog.getByRole("tab", { name: "Ярилцлага" })).first()).toBeChecked();
  await dialog.getByRole("button", { name: "Хаах" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: /^Анкет үзэх/ }).first()).toBeVisible();
});

test("горилогчийн сангаас санал илгээх", async ({ page }) => {
  await open(page, "/employer/pool");
  await page.getByRole("button", { name: /^Анкет үзэх/ }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Санал илгээх" }).click();
  const offer = page.getByRole("dialog", { name: "Санал илгээх" });
  await offer.getByRole("button", { name: "Санал илгээх" }).click();
  await expect(offer.getByRole("textbox", { name: "Саналын текст" })).toBeFocused();
  // Зөвхөн нээлттэй зарууд сонголтод орно.
  await offer.getByRole("combobox", { name: /^Зар/ }).selectOption({ label: "Худалдааны төлөөлөгч /жижиглэн/" });
  await offer.getByRole("textbox", { name: "Саналын текст" }).fill(PERSONAL.text);
  await offer.getByRole("textbox", { name: /хаяг/i }).fill("[ХАЯГ]");
  await offer.getByLabel("Ярилцлагын цаг").fill("2026-12-21T10:00");
  await offer.getByLabel("Хариу өгөх хугацаа").fill("2026-12-20");
  await offer.getByRole("button", { name: "Санал илгээх" }).click();
  await expect(toast(page, "Санал илгээгдлээ")).toBeVisible();
  await expect(offer).toBeHidden();
});
