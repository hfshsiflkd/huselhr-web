import { expect, open, test } from "./support/test";

/**
 * 12 гол хуудасны дэлгэцийн зураг, 3 өргөн. Эх зураг (`__screenshots__`) CI-ийн Linux Chromium-оос гарсан, artboard-той
 * нүдээр тулгаж баталсан: Windows, macOS-д үсгийн зурагдалт өөр тул тэнд алгасна.
 *
 * Санаатай өөрчилбөл: CI-ийн `screenshots` artifact-аас шинэ зургийг аваад artboard-той тулгаж, энэ хавтаст хуулна.
 */
test.skip(process.platform !== "linux", "Эх зураг Linux-ийнх");

const pages = [
  { name: "Pub-Home", url: "/" },
  { name: "Pub-Job", url: "/jobs/1001" },
  { name: "Pub-Company", url: "/companies/baiguullaga-1" },
  { name: "Pub-Employers", url: "/employers" },
  { name: "Sys-Auth", url: "/login?next=/me" },
  { name: "Seeker-Overview", url: "/me", role: "seeker" },
  { name: "Seeker-Anket", url: "/me/anket", role: "seeker" },
  { name: "Seeker-Apps", url: "/me/applications", role: "seeker" },
  { name: "Emp-Home", url: "/employer", role: "employer" },
  { name: "Emp-Apps", url: "/employer/applications?job=1001", role: "employer" },
  { name: "Emp-Post", url: "/employer/post", role: "employer" },
  { name: "Admin-Home", url: "/admin", role: "admin" },
] as const;

for (const [width, height] of [[1440, 900], [834, 1194], [390, 844]] as const)
  test.describe(String(width), () => {
    test.use({ viewport: { width, height } });
    for (const { name, url, ...rest } of pages)
      test(name, async ({ page, login }) => {
        if ("role" in rest) await login(rest.role);
        await open(page, url);
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`${name}-${width}.png`, { fullPage: true });
      });
  });
