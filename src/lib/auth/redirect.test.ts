// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { authConfig } from "@/config/auth";
import { proxy } from "@/proxy";
import { landing, safeNext } from "./redirect";

const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/server", () => ({ getSession: session }));

describe("next", () => {
  it.each([
    "https://outside.invalid",
    "//outside.invalid",
    "/\\evil",
    "/%2fhost",
    "/%255c",
    "/..//evil",
    "/\nhost",
    "/login",
    "/api/v1/me",
    "javascript:alert(1)",
  ])("татгалзана %s", (value) => expect(safeNext(value)).toBeNull());
  it("зөвхөн үйлдлийн төлөв дамжуулна", () => {
    expect(safeNext("/jobs/a-b?apply=1&phone=private")).toBe("/jobs/a-b?apply=1");
    expect(landing("/employer", "seeker")).toBe("/me");
  });
});

describe("proxy", () => {
  async function visit(path: string, role?: string) {
    session.mockResolvedValue(role && { role });
    return proxy(
      new NextRequest("http://localhost" + path, {
        headers: { cookie: role ? authConfig.session.cookieName + "=demo" : "" },
      }),
    );
  }
  it.each(["/me", "/me/saved", "/employer/post"])("зочин %s", async (path) => {
    const response = await visit(path + "?secret=private");
    const target = new URL(response.headers.get("location")!);
    expect(target.pathname).toBe("/login");
    expect(target.searchParams.get("next")).toBe(path);
  });
  it("эрхээр шалгана", async () => {
    expect((await visit("/me", "employer")).headers.get("location")).toBe("http://localhost/employer");
    expect((await visit("/me", "seeker")).status).toBe(200);
    // Байхгүй зам руу rewrite: хуудас нь `not-found.tsx`, HTTP 404.
    const hidden = async (...args: Parameters<typeof visit>) => (await visit(...args)).headers.get("x-middleware-rewrite");
    expect(await hidden("/admin/queue", "seeker")).toBe("http://localhost/not-found");
    expect(await hidden("/admin/orgs", "employer")).toBe("http://localhost/not-found");
    expect(await hidden("/admin")).toBe("http://localhost/not-found");
    expect(await hidden("/admin", "admin")).toBeNull();
  });
});
