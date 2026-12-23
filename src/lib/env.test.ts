// @vitest-environment node
/** Орчны хувьсагч ба build хамгаалалт: production-д mock бүлэг үлдвэл build зогсоно. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { API_GROUPS } from "./api/groups";
import { assertProductionSafe, mockGroups, parseEnv } from "./env";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("parseEnv", () => {
  it("анхдагч: development, бүгд mock", () => {
    const env = parseEnv({});
    expect(env.NEXT_PUBLIC_ENV).toBe("development");
    expect(env.API_LIVE_ENDPOINTS).toEqual([]);
    expect(mockGroups(env)).toEqual([...API_GROUPS]);
  });

  it("бүлгийн жагсаалт, «*», хоосон мөр", () => {
    expect(parseEnv({ API_LIVE_ENDPOINTS: " jobs, taxonomies ,jobs", API_BASE_URL: "http://localhost:4010" }).API_LIVE_ENDPOINTS).toEqual(["jobs", "taxonomies"]);
    expect(parseEnv({ API_LIVE_ENDPOINTS: "*", API_BASE_URL: "https://api.example.com/v1" }).API_LIVE_ENDPOINTS).toEqual([...API_GROUPS]);
    expect(parseEnv({ API_LIVE_ENDPOINTS: "", API_BASE_URL: "" }).API_BASE_URL).toBeUndefined();
  });

  it("үл мэдэгдэх бүлэг, API_BASE_URL-гүй live бүлэг, буруу орчин алдаа", () => {
    expect(() => parseEnv({ API_LIVE_ENDPOINTS: "jobz", API_BASE_URL: "http://localhost:4010" })).toThrow(/jobz/);
    expect(() => parseEnv({ API_LIVE_ENDPOINTS: "jobs" })).toThrow(/API_BASE_URL/);
    expect(() => parseEnv({ NEXT_PUBLIC_ENV: "prod" })).toThrow();
    expect(() => parseEnv({ API_BASE_URL: "ftp://x" })).toThrow();
  });
});

describe("assertProductionSafe", () => {
  it("production-д mock бүлэг үлдвэл бүлгүүдийг нэрлэж зогсооно", () => {
    const env = parseEnv({ NEXT_PUBLIC_ENV: "production", API_LIVE_ENDPOINTS: "jobs,taxonomies", API_BASE_URL: "https://api.example.com/v1" });
    expect(() => assertProductionSafe(env)).toThrow(/companies/);
    expect(() => assertProductionSafe(parseEnv({ NEXT_PUBLIC_ENV: "production" }))).toThrow(/mock/);
  });

  it("production-д бүгд live бол, эсвэл production биш орчинд зөвшөөрнө", () => {
    expect(() => assertProductionSafe(parseEnv({ NEXT_PUBLIC_ENV: "production", API_LIVE_ENDPOINTS: "*", API_BASE_URL: "https://api.example.com/v1" }))).not.toThrow();
    expect(() => assertProductionSafe(parseEnv({ NEXT_PUBLIC_ENV: "staging" }))).not.toThrow();
  });

  it("next.config.ts ачаалахад шалгана (build зогсоно)", async () => {
    vi.stubEnv("NEXT_PUBLIC_ENV", "production");
    vi.stubEnv("API_LIVE_ENDPOINTS", "jobs");
    vi.stubEnv("API_BASE_URL", "http://localhost:4010");
    await expect(import("../../next.config")).rejects.toThrow(/mock/);
    vi.resetModules();
    vi.stubEnv("API_LIVE_ENDPOINTS", "*");
    const config = (await import("../../next.config")).default;
    const [{ source, headers }] = await config.headers!();
    expect(source).toBe("/:path*");
    expect(headers.map(({ key }) => key)).toContain("Content-Security-Policy");
    expect(headers.map(({ key }) => key)).not.toContain("X-Robots-Tag");
  });

  it("production биш орчинд бүх хуудсанд X-Robots-Tag: noindex", async () => {
    vi.stubEnv("NEXT_PUBLIC_ENV", "staging");
    const config = (await import("../../next.config")).default;
    const [{ source, headers }] = await config.headers!();
    expect(source).toBe("/:path*");
    expect(headers).toContainEqual({ key: "X-Robots-Tag", value: "noindex, nofollow" });
  });
});
