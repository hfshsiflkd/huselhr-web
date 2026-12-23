import type { Page } from "@playwright/test";
import { expect, open, test, toast } from "./support/test";

/** Фокусын хүрээ: outline эсвэл box-shadow. */
const focusRing = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement!;
    const style = getComputedStyle(element);
    const shown = (s: CSSStyleDeclaration) => (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
    return shown(style) || shown(getComputedStyle(element.parentElement!));
  });

test("«Үндсэн агуулга руу» холбоос", async ({ page, browserName }) => {
  await open(page, "/about");
  const skip = page.getByRole("link", { name: "Үндсэн агуулга руу" });
  // Safari-д Tab холбоос дээр зогсох эсэх нь хэрэглэгчийн тохиргоо (анхдагч нь үгүй).
  if (browserName === "webkit") await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main:visible")).toBeFocused();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !document.activeElement?.closest("header"))).toBe(true);
});

test("Tab дараалал: фокус харагдана, далд элемент рүү орохгүй", async ({ page, browserName }) => {
  await open(page, "/");
  for (let step = 0; step < 25; step++) {
    await page.keyboard.press("Tab");
    const where = await page.evaluate(() => {
      const element = document.activeElement as HTMLElement;
      const box = element.getBoundingClientRect();
      return { name: element.innerText || element.getAttribute("aria-label") || element.id, body: element === document.body, size: box.width * box.height };
    });
    // WebKit холбоосыг алгасдаг тул цөөн зогсоолын дараа эхэндээ эргэж ирнэ.
    if (browserName === "webkit" && where.body && step > 5) break;
    expect(where.body, `${step + 1} дэх Tab`).toBe(false);
    expect(where.size, where.name).toBeGreaterThan(0);
    expect(await focusRing(page), `«${where.name}» дээр фокусын хүрээ`).toBe(true);
  }
});

test("цонх: фокус дотроо эргэлдэж, Esc-ээр нээсэн товч руу буцна", async ({ page }) => {
  await open(page, "/jobs/1005");
  const report = page.getByRole("button", { name: "Сэжигтэй зар мэдээлэх" }).first();
  await report.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Сэжигтэй зар мэдээлэх" });
  await expect(dialog).toBeVisible();
  for (let step = 0; step < 12; step++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(report).toBeFocused();
});

test("aria-live: шүүлтийн үр дүнгийн тоо, мэдэгдэл", async ({ page, login }) => {
  await login("seeker");
  await open(page, "/");
  // Шүүлт солигдоход мөн элемент үлдэж, текст нь солигдоно (шинээр нэмсэн live region-ийг дэлгэц уншигч уншдаггүй).
  const count = page.locator("main:visible [aria-live=polite]").filter({ hasText: /^\d+ ажлын зар$/ });
  const before = await count.innerText();
  const element = await count.elementHandle();
  await page.getByRole("tab").nth(1).click();
  await expect(count).not.toHaveText(before);
  expect(await element!.evaluate((node) => node.isConnected)).toBe(true);
  await page.getByRole("button", { name: "Зар хадгалах", pressed: false }).first().click();
  await expect(toast(page, "Зарыг хадгаллаа")).toBeVisible();
  await expect(page.locator("[aria-live], [role=status]").filter({ hasText: "Зарыг хадгаллаа" }).first()).toBeAttached();
});

test("200% томруулалт: хэвтээ гүйлтгүй, агуулга тасрахгүй", async ({ page, viewport }) => {
  // Browser-ийн 200% zoom нь CSS өргөнийг хоёр дахин багасгадагтай ижил (WCAG 1.4.4, 1.4.10: 320px хүртэл).
  await page.setViewportSize({ width: Math.max(320, Math.round(viewport!.width / 2)), height: Math.round(viewport!.height / 2) });
  for (const url of ["/", "/jobs/1005", "/login", "/employers"]) {
    await open(page, url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), url).toBeLessThanOrEqual(0);
  }
});

test("prefers-reduced-motion: хөдөлгөөнгүй", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/jobs/1005");
  await page.getByRole("button", { name: "Сэжигтэй зар мэдээлэх" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  // Өнгөний 0.12s шилжилт хөдөлгөөн биш: зөвхөн байрлал, хэмжээ, нэртэй animation-ийг шалгана.
  const moving = () =>
    page.evaluate(() =>
      document
        .getAnimations()
        .map((animation) => (animation as CSSTransition).transitionProperty ?? (animation as CSSAnimation).animationName ?? "script")
        .filter((name) => !/color|opacity/.test(name)),
    );
  expect(await moving()).toEqual([]);
  await page.goto("/");
  expect(await moving(), "skeleton").toEqual([]);
});
