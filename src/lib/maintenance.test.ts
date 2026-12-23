// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseEnv, resetEnvCache } from "./env";
import { maintenanceResponse, retryAfter } from "./maintenance";

const WINDOW = "2026-12-20T02:00:00+08:00/2026-12-20T04:00:00+08:00";
const respond = (path: string) => maintenanceResponse(new NextRequest("http://localhost" + path));

beforeEach(resetEnvCache);
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  resetEnvCache();
});

describe("maintenanceResponse", () => {
  it("унтраалттай бол хөндлөнгөөс оролцохгүй", async () => {
    expect(await respond("/")).toBeNull();
    vi.stubEnv("MAINTENANCE_MODE", "0");
    expect(await respond("/api/v1/jobs")).toBeNull();
  });

  it("асаалттай: хуудас HTML, API JSON, хоёулаа 503 + Retry-After", async () => {
    vi.stubEnv("MAINTENANCE_MODE", "1");
    const fetched = vi.fn().mockResolvedValueOnce(new Response("<h1>Sys-Maintenance</h1>")).mockRejectedValueOnce(new Error("offline"));
    vi.stubGlobal("fetch", fetched);
    const page = (await respond("/me/anket?x=1"))!;
    expect(page.status).toBe(503);
    expect(String(fetched.mock.calls[0][0])).toBe("http://localhost/maintenance");
    expect(await page.text()).toContain("Sys-Maintenance");
    expect(page.headers.get("retry-after")).toBe("3600");
    // Хуудсыг авч чадаагүй ч 503, ойлгомжтой текст.
    const fallback = (await respond("/"))!;
    expect(fallback.status).toBe(503);
    expect(await fallback.text()).toContain("Засвар үйлчилгээ хийгдэж байна");

    const api = (await respond("/api/v1/jobs"))!;
    expect(api.status).toBe(503);
    expect(api.headers.get("cache-control")).toBe("no-store");
    expect(await api.json()).toMatchObject({ code: "MAINTENANCE" });
  });
});

describe("тохиргоо", () => {
  it("Retry-After: цаг дуустал, багадаа 5 минут", () => {
    const window = parseEnv({ MAINTENANCE_WINDOW: WINDOW }).MAINTENANCE_WINDOW!;
    expect(retryAfter(window, Date.parse("2026-12-20T03:00:00+08:00"))).toBe(3600);
    expect(retryAfter(window, Date.parse("2026-12-20T05:00:00+08:00"))).toBe(300);
  });

  it.each(["2026-12-20", "2026-12-20T04:00:00+08:00/2026-12-20T02:00:00+08:00", "02:00/04:00"])("буруу цаг: %s", (value) =>
    expect(() => parseEnv({ MAINTENANCE_WINDOW: value })).toThrow(/MAINTENANCE_WINDOW/));
});
