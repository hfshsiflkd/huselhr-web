import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, open, PERSONAL, test } from "./support/test";

/**
 * axe: хуудас, цонх бүр 1440 ба 390 өргөнөөр, serious/critical = 0 (WCAG 2.2 AA).
 * Цонхыг `show`-оор нээнэ. `only`: зөвхөн тухайн өргөнд байдаг.
 */
interface Screen {
  name: string;
  url: string;
  role?: "seeker" | "employer" | "admin";
  show?: (page: Page) => Promise<unknown>;
  only?: "phone" | "desktop";
}

/** «HR»: брэндийн нэрийн бичлэг (logotype), WCAG 1.4.3-ын тодосгох шаардлагаас чөлөөлөгдөнө. Өнгө нь artboard-ынх (Gateway). */
const WORDMARK = "#gw-b > span";

const button = (page: Page, name: string | RegExp) => page.locator("main:visible").getByRole("button", { name }).locator("visible=true").first();
const click = (name: string | RegExp) => (page: Page) => button(page, name).click();
const inDialog = (page: Page, name: string | RegExp) => page.getByRole("dialog").getByRole("button", { name }).first();

async function requestCode(page: Page, fill: () => Promise<unknown>) {
  await fill();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog").getByText("Код илгээлээ", { exact: true })).toBeVisible();
}
const sendPhoneCode = (page: Page) => requestCode(page, () => page.getByRole("dialog").getByRole("textbox", { name: "Утасны дугаар" }).fill(PERSONAL.phone));
async function wrongCode(page: Page, times: number) {
  await sendPhoneCode(page);
  for (let i = 0; i < times; i++) {
    await page.getByRole("dialog").getByRole("textbox").fill(String(100000 + i));
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog").getByText(i === 4 ? /түр/ : `Код буруу байна. ${4 - i} оролдлого үлдлээ.`).first()).toBeVisible();
  }
}

const guest: Screen[] = [
  { name: "нүүр", url: "/" },
  { name: "нүүр, 0 илэрц", url: "/?q=баахгүйүг" },
  { name: "шүүлтүүр (sheet)", url: "/", only: "phone", show: click(/^Шүүлтүүр/) },
  { name: "цэс (sheet)", url: "/", only: "phone", show: (page) => page.getByRole("button", { name: /Цэс/ }).first().click() },
  { name: "зар", url: "/jobs/1005" },
  { name: "хаагдсан зар", url: "/jobs/1013" },
  { name: "байгууллага", url: "/companies/baiguullaga-1" },
  { name: "ажил олгогчид", url: "/employers" },
  { name: "үйлчилгээ", url: "/services" },
  { name: "тусгай үйлчилгээ", url: "/special-services" },
  { name: "бидний тухай", url: "/about" },
  { name: "гэрээ", url: "/contracts" },
  { name: "нууцлал", url: "/privacy" },
  { name: "gateway", url: "/gateway" },
  { name: "нэвтрэх шаардлагатай", url: "/login?next=/me" },
  { name: "404", url: "/baihgui" },
  { name: "нэвтрэх цонх", url: "/jobs/1005", show: click("Анкет илгээх") },
  { name: "код илгээсэн", url: "/jobs/1005", show: async (page) => { await click("Анкет илгээх")(page); await sendPhoneCode(page); } },
  { name: "код буруу", url: "/jobs/1005", show: async (page) => { await click("Анкет илгээх")(page); await wrongCode(page, 1); } },
  { name: "түр хаалт", url: "/jobs/1005", show: async (page) => { await click("Анкет илгээх")(page); await wrongCode(page, 5); } },
  { name: "мэдээлэх цонх", url: "/jobs/1005", show: click("Сэжигтэй зар мэдээлэх") },
  { name: "хуваалцах цонх", url: "/jobs/1005", show: click("Хуваалцах") },
  { name: "санал хүсэлтийн цонх", url: "/about?help=1", show: async () => {} },
  { name: "бүртгүүлэх цонх", url: "/?register=1", show: async () => {} },
  { name: "товч бүртгэлийн цонх", url: "/?quick=1", show: async () => {} },
  { name: "зарын мэдэгдлийн цонх", url: "/?alert=1", show: async () => {} },
];

const seeker: Screen[] = [
  ...["", "/anket", "/applications", "/matches", "/offers", "/saved", "/alerts", "/settings"].map((path) => ({ name: `/me${path}`, url: `/me${path}` })),
  { name: "анкет илгээх цонх", url: "/jobs/1005", show: click("Анкет илгээх") },
  { name: "өргөдөл илгээсэн", url: "/jobs/1005", show: async (page) => { await click("Анкет илгээх")(page); await inDialog(page, "Анкет илгээх").click(); await expect(page.getByText("Өргөдөл илгээгдлээ")).toBeVisible(); } },
  { name: "саналаас татгалзах", url: "/me/offers", show: click("Татгалзах") },
  { name: "саналын цаг сонгох", url: "/me/offers", show: click("Өөр цаг санал болгох") },
  { name: "бүртгэл устгах", url: "/me/settings", show: click(/устгах/) },
  { name: "сесс дууссан", url: "/me/settings", show: async (page) => { await page.context().clearCookies({ name: "hr_session" }); await page.locator("main:visible").getByRole("switch").first().click(); } },
];

const employer: Screen[] = [
  ...["", "/applications", "/contract", "/extra", "/jobs", "/messages", "/org", "/pool", "/post", "/stats"].map((path) => ({ name: `/employer${path}`, url: `/employer${path}` })),
  { name: "зар оруулах, алдаатай", url: "/employer/post", show: async (page) => { await click("Захиалга илгээх")(page); await expect(page.locator("[aria-invalid=true]").first()).toBeVisible(); } },
  { name: "хянагдаж буй зар", url: "/jobs/1010" },
  { name: "горилогчийн анкет", url: "/employer/applications?job=1001", show: click(/^Анкет үзэх/) },
  { name: "ярилцлагад урих", url: "/employer/applications?job=1001", show: async (page) => { await click(/^Анкет үзэх/)(page); await inDialog(page, "Ярилцлагад урих").click(); await expect(page.getByRole("dialog", { name: "Ярилцлагад урих" })).toBeVisible(); } },
  { name: "өргөдлөөс татгалзах", url: "/employer/applications?job=1001", show: async (page) => { await click(/^Анкет үзэх/)(page); await inDialog(page, "Татгалзах").click(); await expect(page.getByRole("alertdialog")).toBeVisible(); } },
  { name: "сангийн анкет", url: "/employer/pool", show: click(/^Анкет үзэх/) },
  { name: "санал илгээх", url: "/employer/pool", show: async (page) => { await click(/^Анкет үзэх/)(page); await inDialog(page, "Санал илгээх").click(); await expect(page.getByRole("dialog", { name: "Санал илгээх" })).toBeVisible(); } },
  { name: "мэдэгдэл (popover)", url: "/employer", show: (page) => page.getByRole("button", { name: /^Мэдэгдэл/ }).first().click() },
  { name: "хэрэглэгчийн цэс", url: "/employer", only: "desktop", show: (page) => page.getByRole("button", { name: "Хэрэглэгчийн цэс" }).click() },
];

const admin: Screen[] = [
  ...["", "/jobs", "/orgs", "/reports", "/messages", "/special"].map((path) => ({ name: `/admin${path}`, url: `/admin${path}` })),
  { name: "зар буцаах", url: "/admin/jobs", only: "desktop", show: click("Засуулахаар буцаах") },
  { name: "зараас татгалзах", url: "/admin/jobs", only: "desktop", show: click("Татгалзах") },
  { name: "байгууллагаас татгалзах", url: "/admin/orgs", only: "desktop", show: click("Татгалзах") },
  { name: "хайлт", url: "/admin", only: "desktop", show: async (page) => { await page.getByRole("searchbox").first().fill("Промоутер"); await page.keyboard.press("Enter"); await expect(page.getByRole("dialog").getByText(/илэрц/).first()).toBeVisible(); } },
];

const sizes = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } } as const;

for (const [role, screens] of Object.entries({ guest, seeker, employer, admin }))
  for (const [size, viewport] of Object.entries(sizes))
    test.describe(`${role} ${viewport.width}`, () => {
      test.use({ viewport, contextOptions: { reducedMotion: "reduce" } });
      for (const screen of screens.filter(({ only }) => !only || only === size))
        test(screen.name, async ({ page, login }) => {
          if (role !== "guest") await login(role as "seeker" | "employer" | "admin");
          await open(page, screen.url);
          if (screen.show) {
            await screen.show(page);
            await expect(page.locator("[role=dialog], [role=alertdialog], [role=menu], [aria-invalid=true]").locator("visible=true").first()).toBeVisible();
            await expect(page.locator("[role=dialog] .hr-skel, [role=dialog] [aria-busy=true]")).toHaveCount(0);
          }
          const { violations } = await new AxeBuilder({ page }).exclude(WORDMARK).analyze();
          expect(violations.filter(({ impact }) => impact === "serious" || impact === "critical").map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(" ")).join(", ")}`)).toEqual([]);
        });
    });
