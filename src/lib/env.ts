import { z } from "zod";
import { API_GROUPS, type ApiGroup } from "./api/groups";

/**
 * Орчны хувьсагч (design/API-ENDPOINTS.md «Орчны хувьсагчид»). Жишээ: .env.example.
 * next.config.ts ч импортлодог тул `server-only` биш. API_BASE_URL-ийг client кодонд бүү ашигла.
 */

export const APP_ENVIRONMENTS = ["development", "preview", "staging", "production"] as const;
export type AppEnvironment = (typeof APP_ENVIRONMENTS)[number];

/** «jobs,taxonomies» → ["jobs","taxonomies"]. «*» эсвэл «all» → бүх бүлэг. Үл мэдэгдэх нэр алдаа. */
function parseGroups(value: string, ctx: z.RefinementCtx): ApiGroup[] {
  const names = value
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  if (names.length === 1 && (names[0] === "*" || names[0] === "all")) return [...API_GROUPS];
  const unknown = names.filter((name) => !(API_GROUPS as readonly string[]).includes(name));
  if (unknown.length > 0) {
    ctx.addIssue({
      code: "custom",
      message: `API_LIVE_ENDPOINTS: үл мэдэгдэх бүлэг ${unknown.join(", ")}. Боломжит: ${API_GROUPS.join(", ")}`,
    });
    return [];
  }
  return [...new Set(names)] as ApiGroup[];
}

/** «2026-12-20T02:00:00+08:00/2026-12-20T04:00:00+08:00» → { start, end }. */
function parseWindow(value: string | undefined, ctx: z.RefinementCtx): MaintenanceWindow | null {
  if (!value) return null;
  const [start, end, ...rest] = value.split("/");
  const valid = [start, end].every((date) => z.iso.datetime({ offset: true }).safeParse(date).success);
  if (!valid || rest.length > 0 || Date.parse(start) >= Date.parse(end)) {
    ctx.addIssue({ code: "custom", message: "MAINTENANCE_WINDOW: «эхлэх/дуусах» ISO огноо (+08:00-тэй), эхлэх нь өмнө байна." });
    return null;
  }
  return { start, end };
}

/** Засварын цаг. */
export interface MaintenanceWindow {
  start: string;
  end: string;
}

const envSchema = z
  .object({
    MAINTENANCE_MODE: z.enum(["0", "1", "false", "true"]).default("0").transform((value) => value === "1" || value === "true"),
    MAINTENANCE_WINDOW: z.string().optional().transform(parseWindow),
    NEXT_PUBLIC_ENV: z.enum(APP_ENVIRONMENTS).default("development"),
    API_BASE_URL: z.url({ protocol: /^https?$/ }).optional(),
    API_LIVE_ENDPOINTS: z.string().default("").transform(parseGroups),
    NEXT_PUBLIC_SITE_URL: z.url({ protocol: /^https?$/ }).default("http://localhost:3000"),
  })
  .superRefine((env, ctx) => {
    if (env.API_LIVE_ENDPOINTS.length > 0 && !env.API_BASE_URL) {
      ctx.addIssue({
        code: "custom",
        path: ["API_BASE_URL"],
        message: "API_LIVE_ENDPOINTS-д бүлэг байгаа тул API_BASE_URL заавал.",
      });
    }
  });

export type AppEnv = Omit<z.output<typeof envSchema>, "API_LIVE_ENDPOINTS"> & {
  API_LIVE_ENDPOINTS: readonly ApiGroup[];
};

/** Хоосон мөрийг байхгүйд тооцно (.env-д `API_BASE_URL=` гэж үлдээсэн үед). */
function clean(source: Record<string, string | undefined>): Record<string, string | undefined> {
  return Object.fromEntries(Object.entries(source).map(([key, value]) => [key, value === "" ? undefined : value]));
}

export function parseEnv(source: Record<string, string | undefined>): AppEnv {
  const result = envSchema.safeParse(
    clean({
      NEXT_PUBLIC_ENV: source.NEXT_PUBLIC_ENV,
      API_BASE_URL: source.API_BASE_URL,
      API_LIVE_ENDPOINTS: source.API_LIVE_ENDPOINTS ?? "",
      NEXT_PUBLIC_SITE_URL: source.NEXT_PUBLIC_SITE_URL,
      MAINTENANCE_MODE: source.MAINTENANCE_MODE,
      MAINTENANCE_WINDOW: source.MAINTENANCE_WINDOW,
    }),
  );
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `- ${issue.path.join(".") || "env"}: ${issue.message}`);
    throw new Error(`Орчны хувьсагч буруу:\n${lines.join("\n")}`);
  }
  return result.data;
}

let cached: AppEnv | undefined;

/** process.env-ийг нэг удаа уншиж шалгана. */
export function getEnv(): AppEnv {
  cached ??= parseEnv({
    // NEXT_PUBLIC_* нь build үед орлогддог тул шууд нэрээр уншина.
    NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    API_BASE_URL: process.env.API_BASE_URL,
    API_LIVE_ENDPOINTS: process.env.API_LIVE_ENDPOINTS,
    MAINTENANCE_MODE: process.env.MAINTENANCE_MODE,
    MAINTENANCE_WINDOW: process.env.MAINTENANCE_WINDOW,
  });
  return cached;
}

/** Тестэд: кэшийг цэвэрлэнэ. */
export function resetEnvCache(): void {
  cached = undefined;
}

/** Mock-оор үйлчлэх бүлгүүд. */
export function mockGroups(env: AppEnv): ApiGroup[] {
  return API_GROUPS.filter((group) => !env.API_LIVE_ENDPOINTS.includes(group));
}

export function isLiveGroup(env: AppEnv, group: ApiGroup): boolean {
  return env.API_LIVE_ENDPOINTS.includes(group);
}

/**
 * Production хамгаалалт: NEXT_PUBLIC_ENV=production үед бүх бүлэг live байх ёстой.
 * next.config.ts (build) ба сервер adapter хоёулаа дуудна.
 */
export function assertProductionSafe(env: AppEnv): void {
  if (env.NEXT_PUBLIC_ENV !== "production") return;
  const mocked = mockGroups(env);
  if (mocked.length > 0) {
    throw new Error(
      `NEXT_PUBLIC_ENV=production боловч дараах бүлгүүд mock байна: ${mocked.join(", ")}. ` +
        `API_LIVE_ENDPOINTS-д нэмэх (эсвэл «*») ба API_BASE_URL-ийг тохируулна уу.`,
    );
  }
}
