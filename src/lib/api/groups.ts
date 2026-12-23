/**
 * API бүлгүүд ба endpoint → бүлгийн зураглал (design/API-ENDPOINTS.md).
 * `API_LIVE_ENDPOINTS`-д бүлэг нэмэхэд тэр бүлгийн бүх endpoint жинхэнэ backend руу шилжинэ.
 * Энэ жагсаалт ба contracts/openapi.yaml-ийн paths тэнцүү байхыг тест шалгана.
 */

export const API_GROUPS = [
  "taxonomies",
  "jobs",
  "companies",
  "auth",
  "profile",
  "applications",
  "saved",
  "alerts",
  "offers",
  "employer",
  "employerJobs",
  "employerApplications",
  "candidates",
  "misc",
  "admin",
] as const;

export type ApiGroup = (typeof API_GROUPS)[number];

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiOperation {
  method: HttpMethod;
  /** OpenAPI path template (`/jobs/{id}`). */
  path: string;
  group: ApiGroup;
  /** public: session cookie дамжуулахгүй (кэшлэх боломжтой). session: ирсэн cookie-г дамжуулна. */
  access: "public" | "session";
}

const op = (method: HttpMethod, path: string, group: ApiGroup, access: ApiOperation["access"] = "session"): ApiOperation => ({
  method,
  path,
  group,
  access,
});

export const API_OPERATIONS: readonly ApiOperation[] = [
  op("GET", "/taxonomies", "taxonomies", "public"),

  op("GET", "/jobs", "jobs", "public"),
  op("GET", "/jobs/{id}", "jobs"),
  op("GET", "/jobs/{id}/similar", "jobs", "public"),
  op("POST", "/jobs/{id}/reports", "jobs"),

  op("GET", "/companies/featured", "companies", "public"),
  op("GET", "/companies/{slug}", "companies", "public"),

  op("POST", "/auth/otp/request", "auth"),
  op("POST", "/auth/otp/verify", "auth"),
  op("POST", "/auth/logout", "auth"),
  op("GET", "/me", "auth"),

  op("GET", "/me/profile", "profile"),
  op("PUT", "/me/profile", "profile"),
  op("PATCH", "/me/profile", "profile"),
  op("POST", "/me/profile/deletion-code", "profile"),
  op("PATCH", "/me/profile/status", "profile"),
  op("DELETE", "/me/profile", "profile"),
  op("POST", "/me/profile/cv", "profile"),
  op("DELETE", "/me/profile/cv", "profile"),
  op("GET", "/me/matches", "profile"),

  op("POST", "/jobs/{id}/applications", "applications"),
  op("GET", "/me/applications", "applications"),
  op("DELETE", "/me/applications/{id}", "applications"),

  op("GET", "/me/saved", "saved"),
  op("PUT", "/me/saved/{jobId}", "saved"),
  op("DELETE", "/me/saved/{jobId}", "saved"),
  op("GET", "/me/follows", "saved"),
  op("PUT", "/me/follows/{companyId}", "saved"),
  op("DELETE", "/me/follows/{companyId}", "saved"),

  op("GET", "/me/alerts", "alerts"),
  op("POST", "/me/alerts", "alerts"),
  op("PATCH", "/me/alerts/{id}", "alerts"),
  op("DELETE", "/me/alerts/{id}", "alerts"),
  op("GET", "/me/notifications", "alerts"),
  op("POST", "/me/notifications/read", "alerts"),

  op("GET", "/me/offers", "offers"),
  op("POST", "/me/offers/{id}/accept", "offers"),
  op("POST", "/me/offers/{id}/propose", "offers"),
  op("POST", "/me/offers/{id}/decline", "offers"),

  op("POST", "/employers", "employer"),
  op("GET", "/employer/org", "employer"),
  op("PUT", "/employer/org", "employer"),
  op("POST", "/employer/org/logo", "employer"),
  op("GET", "/employer/org/contract", "employer"),

  op("GET", "/employer/jobs", "employerJobs"),
  op("POST", "/employer/jobs", "employerJobs"),
  op("GET", "/employer/jobs/{id}", "employerJobs"),
  op("PUT", "/employer/jobs/{id}", "employerJobs"),
  op("DELETE", "/employer/jobs/{id}", "employerJobs"),
  op("PATCH", "/employer/jobs/{id}/status", "employerJobs"),

  op("GET", "/employer/applications", "employerApplications"),
  op("GET", "/employer/applications/export", "employerApplications"),
  op("PATCH", "/employer/applications/{id}", "employerApplications"),

  op("GET", "/employer/candidates", "candidates"),
  op("GET", "/employer/candidates/{id}", "candidates"),
  op("GET", "/employer/candidates/{id}/cv", "candidates"),
  op("POST", "/employer/candidates/{id}/offers", "candidates"),

  op("GET", "/employer/stats", "misc"),
  op("GET", "/employer/messages", "misc"),
  op("POST", "/employer/messages", "misc"),
  op("POST", "/employer/messages/read", "misc"),
  op("POST", "/special-requests", "misc"),
  op("POST", "/feedback", "misc"),

  op("GET", "/admin/queue", "admin"),
  op("POST", "/admin/search", "admin"),
  op("GET", "/admin/orgs/{id}", "admin"),
  op("PATCH", "/admin/orgs/{id}", "admin"),
  op("GET", "/admin/jobs/{id}", "admin"),
  op("PATCH", "/admin/jobs/{id}", "admin"),
  op("GET", "/admin/reports/{id}", "admin"),
  op("PATCH", "/admin/reports/{id}", "admin"),
  op("GET", "/admin/messages", "admin"),
  op("GET", "/admin/messages/{id}", "admin"),
  op("PATCH", "/admin/messages/{id}", "admin"),
  op("POST", "/admin/messages/{id}/replies", "admin"),
  op("GET", "/admin/special-requests/{id}", "admin"),
  op("PATCH", "/admin/special-requests/{id}", "admin"),
];

export interface MatchedOperation {
  operation: ApiOperation;
  /** Path параметрүүд (`{ id: "12" }`), URL-decode хийсэн. */
  params: Record<string, string>;
}

function segments(path: string): string[] {
  return path.split("/").filter(Boolean);
}

/**
 * Хүсэлтийн method ба `/v1`-гүй path-аас endpoint-ийг олно. Тогтмол сегмент параметрээс давуу
 * (`/companies/featured` нь `/companies/{slug}` биш).
 */
export function matchOperation(method: string, path: string): MatchedOperation | null {
  const parts = segments(path);
  let best: { match: MatchedOperation; literals: number } | null = null;
  for (const operation of API_OPERATIONS) {
    if (operation.method !== method.toUpperCase()) continue;
    const template = segments(operation.path);
    if (template.length !== parts.length) continue;
    const params: Record<string, string> = {};
    let literals = 0;
    let ok = true;
    for (let i = 0; i < template.length; i++) {
      const t = template[i];
      if (t.startsWith("{") && t.endsWith("}")) {
        try {
          params[t.slice(1, -1)] = decodeURIComponent(parts[i]);
        } catch {
          ok = false;
          break;
        }
      } else if (t === parts[i]) {
        literals++;
      } else {
        ok = false;
        break;
      }
    }
    if (ok && (!best || literals > best.literals)) best = { match: { operation, params }, literals };
  }
  return best?.match ?? null;
}

/** Тухайн path-д ямар нэг method тохирох эсэх (405-ийг 404-өөс ялгах). */
export function pathExists(path: string): boolean {
  const parts = segments(path);
  return API_OPERATIONS.some((operation) => {
    const template = segments(operation.path);
    return (
      template.length === parts.length && template.every((t, i) => (t.startsWith("{") ? true : t === parts[i]))
    );
  });
}
