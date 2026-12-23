import { expect, open, OTP_CODE, PERSONAL, settled, test } from "./support/test";

test("зочин: хайх → шүүх → зар → нэвтрэх (буруу, зөв код) → анкет илгээх", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("searchbox").or(page.getByRole("textbox", { name: /Түлхүүр үг/ })).first().fill("төлөөлөгч");
  await page.getByRole("button", { name: "Хайх", exact: true }).click();
  await expect(page).toHaveURL(/[?&]q=/);
  await settled(page);
  const cards = page.locator("main article, main .hr-job");
  const found = await cards.count();
  expect(found).toBeGreaterThan(1);

  if (await page.getByRole("button", { name: /^Шүүлтүүр/ }).first().isVisible()) {
    await page.getByRole("button", { name: /^Шүүлтүүр/ }).first().click();
    const sheet = page.getByRole("dialog");
    await sheet.getByRole("checkbox", { name: /Бүтэн цаг/ }).check();
    await sheet.getByRole("button", { name: /зар харах$/ }).click();
    await expect(sheet).toBeHidden();
  } else await page.getByRole("complementary").getByRole("checkbox", { name: /Бүтэн цаг/ }).check();
  await expect(page).toHaveURL(/[?&]type=/);
  await settled(page);

  // Демо горилогч 1001, 1002-т аль хэдийн илгээсэн.
  await page.locator('main:visible a[href^="/jobs/1020-"]').first().click();
  await expect(page).toHaveURL(/\/jobs\/1020-/);
  const title = await page.getByRole("heading", { level: 1 }).innerText();
  await page.getByRole("button", { name: "Анкет илгээх" }).locator("visible=true").first().click();

  const login = page.getByRole("dialog");
  await expect(login).toHaveAccessibleName("Нэвтрэх");
  await login.getByRole("textbox", { name: "Утасны дугаар" }).fill(PERSONAL.phone);
  await page.keyboard.press("Enter");
  const code = login.getByRole("textbox");
  await expect(login.getByText("Код илгээлээ", { exact: true })).toBeVisible();
  await code.fill("000000");
  await page.keyboard.press("Enter");
  await expect(login.getByText("Код буруу байна. 4 оролдлого үлдлээ.")).toBeVisible();
  await code.fill(OTP_CODE);
  await page.keyboard.press("Enter");

  const apply = page.getByRole("dialog", { name: "Анкет илгээх" });
  await apply.getByRole("textbox", { name: /Ажил олгогчид хэлэх үг/ }).fill(PERSONAL.text);
  await apply.getByRole("button", { name: "Анкет илгээх" }).click();
  await expect(apply.getByText("Өргөдөл илгээгдлээ")).toBeVisible();
  await apply.getByRole("link", { name: "Илгээсэн өргөдөл харах" }).click();
  await expect(page).toHaveURL(/\/me\/applications$/);
  await expect(page.getByRole("heading", { level: 1, name: "Илгээсэн өргөдөл" })).toBeVisible();
  await expect(page.locator("main:visible")).toContainText(title);
});
