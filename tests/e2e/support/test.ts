import path from "node:path";
import { test as base, expect, type Page } from "@playwright/test";
import { LIVE, startContractProxy, type ContractProxy } from "./contract-proxy";
import { OTP_CODE, startServer } from "./server";

export { expect, OTP_CODE };

/** Тестэд оруулдаг «хувийн» утгууд. `clean` fixture storage, URL, console-д орсон эсэхийг шалгана. */
export const PERSONAL = {
  phone: "88105523",
  register: "6120457",
  email: "e2e-person@example.test",
  name: "Туршилтын Овог Нэр",
  text: "Туршилтын хувийн тэмдэглэл",
} as const;

type Role = "seeker" | "employer" | "admin";
const LOGIN = {
  seeker: { audience: "seeker", phone: PERSONAL.phone },
  employer: { audience: "employer", registerNumber: PERSONAL.register },
  admin: { audience: "seeker", phone: "00000000" },
} as const;

interface Fixtures {
  /** Тестийн серверт нэмэх орчны хувьсагч. */
  serverEnv: Record<string, string>;
  /** Хуудас нээхээс өмнө API-аар нэвтэрнэ (нэвтрэх цонхыг өөрөө шалгадаггүй тестэд). */
  login: (role: Role) => Promise<void>;
  clean: void;
}

interface WorkerFixtures {
  /** `E2E_LIVE=1` үед л: гэрээ шалгагч proxy. */
  contract: ContractProxy | null;
}

export const test = base.extend<Fixtures, WorkerFixtures>({
  contract: [
    async ({}, use) => {
      const proxy = LIVE ? await startContractProxy(process.env.E2E_PRISM!) : null;
      await use(proxy);
      await proxy?.stop();
    },
    { scope: "worker" },
  ],
  serverEnv: [{}, { option: true }],
  baseURL: async ({ serverEnv, contract }, use, info) => {
    // Live горим: browser → frontend → Prism → mock backend. Backend-ээ өөрөө сонгосон тестийг хэвээр үлдээнэ.
    const live = contract && !serverEnv.API_BASE_URL;
    const backend = live ? await startServer() : null;
    if (backend) contract!.target = backend.url;
    const server = await startServer(live ? { ...serverEnv, API_LIVE_ENDPOINTS: "*", API_BASE_URL: contract.url } : serverEnv);
    await use(server.url);
    await server.stop();
    await backend?.stop();
    if (live) expect(contract.violations(), "contracts/openapi.yaml-ийн зөрчил").toEqual([]);
    if (info.status !== info.expectedStatus) await info.attach("server.log", { body: server.log(), contentType: "text/plain" });
  },
  context: async ({ context, baseURL }, use) => {
    await context.addInitScript({ path: path.join(__dirname, "shift-date.cjs") });
    await context.addCookies([{ name: "hr_cookie_notice", value: "1", url: baseURL! }]);
    await use(context);
  },
  login: async ({ context, baseURL }, use) => {
    await use(async (role) => {
      const headers = { origin: baseURL! };
      const sent = await context.request.post("/api/v1/auth/otp/request", { data: LOGIN[role], headers });
      expect(sent.status(), await sent.text()).toBe(200);
      const verified = await context.request.post("/api/v1/auth/otp/verify", { data: { ...LOGIN[role], code: OTP_CODE }, headers });
      expect(verified.status(), await verified.text()).toBe(200);
    });
  },
  /** Тест бүрийн төгсгөлд: хувийн мэдээлэл storage, URL, cookie, console-д үлдээгүй, CSP юуг ч хориглоогүй. */
  clean: [
    async ({ context, page }, use) => {
      const urls: string[] = [];
      const logs: string[] = [];
      context.on("request", (request) => urls.push(request.url()));
      page.on("framenavigated", (frame) => urls.push(frame.url()));
      page.on("console", (message) => logs.push(message.text()));
      await use();
      if (page.isClosed() || page.url() === "about:blank") return;
      const storage = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, history.state]));
      const cookies = (await context.cookies()).filter(({ name }) => name !== "hr_session");
      const places = { url: decodeURIComponent(urls.join("\n").replace(/%(?![0-9a-f]{2})/gi, "")), console: logs.join("\n"), storage, cookie: JSON.stringify(cookies) };
      for (const [place, content] of Object.entries(places))
        for (const [name, value] of Object.entries(PERSONAL)) expect(content, `${place}-д ${name} орсон`).not.toContain(value);
      expect(logs.filter((text) => /content[- ]security[- ]policy/i.test(text)), "CSP зөрчил").toEqual([]);
      expect(cookies.map(({ name }) => name)).toEqual(["hr_cookie_notice"]);
      expect(JSON.parse(storage).slice(0, 2), "storage хоосон").toEqual([{}, {}]);
    },
    { auto: true },
  ],
});

/** Хуудас ачаалж, skeleton арилсныг хүлээнэ. */
export async function open(page: Page, url: string) {
  await page.goto(url);
  await settled(page);
}

export async function settled(page: Page) {
  await expect(page.locator("main:visible .hr-skel, main:visible [aria-busy=true]")).toHaveCount(0);
}

/** Мэдэгдлийн текст (дэлгэц уншигчид зориулсан давхар хуулбарыг оруулахгүй). */
export const toast = (page: Page, text: string) => page.locator(".hr-toast__text", { hasText: text });
