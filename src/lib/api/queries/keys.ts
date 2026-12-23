/**
 * TanStack Query түлхүүрийн үйлдвэр (домэйн бүрт). Invalidate хийхдээ домэйны үндсэн түлхүүрийг ашиглана:
 * `queryClient.invalidateQueries({ queryKey: qk.jobs.all })`.
 */
import type { QueryOf } from "./types";

export const qk = {
  taxonomies: ["taxonomies"] as const,
  jobs: {
    all: ["jobs"] as const,
    list: (query: QueryOf<"/jobs"> = {}) => ["jobs", "list", query] as const,
    detail: (id: string) => ["jobs", "detail", id] as const,
    similar: (id: string) => ["jobs", "similar", id] as const,
  },
  companies: {
    all: ["companies"] as const,
    featured: () => ["companies", "featured"] as const,
    detail: (slug: string) => ["companies", "detail", slug] as const,
  },
  me: {
    all: ["me"] as const,
    removal: (kind: "saved" | "alerts") => ["me", kind, "remove"] as const,
    session: () => ["me", "session"] as const,
    profile: () => ["me", "profile"] as const,
    matches: (query: QueryOf<"/me/matches"> = {}) => ["me", "matches", query] as const,
    applications: (query: QueryOf<"/me/applications"> = {}) => ["me", "applications", query] as const,
    saved: (query: QueryOf<"/me/saved"> = {}) => ["me", "saved", query] as const,
    follows: (query: QueryOf<"/me/follows"> = {}) => ["me", "follows", query] as const,
    alerts: (query: QueryOf<"/me/alerts"> = {}) => ["me", "alerts", query] as const,
    notifications: (query: QueryOf<"/me/notifications"> = {}) => ["me", "notifications", query] as const,
    offers: (query: QueryOf<"/me/offers"> = {}) => ["me", "offers", query] as const,
  },
  employer: {
    all: ["employer"] as const,
    org: () => ["employer", "org"] as const,
    jobs: (query: QueryOf<"/employer/jobs"> = {}) => ["employer", "jobs", query] as const,
    job: (id: string) => ["employer", "job", id] as const,
    applicationLists: ["employer", "applications"] as const,
    applications: (query: QueryOf<"/employer/applications"> = {}) => ["employer", "applications", query] as const,
    candidates: (query: QueryOf<"/employer/candidates"> = {}) => ["employer", "candidates", query] as const,
    candidate: (id: string) => ["employer", "candidate", id] as const,
    stats: (query: QueryOf<"/employer/stats"> = {}) => ["employer", "stats", query] as const,
    messages: (query: QueryOf<"/employer/messages"> = {}) => ["employer", "messages", query] as const,
  },
  admin: {
    all: ["admin"] as const,
    queue: (query: QueryOf<"/admin/queue"> = {}) => ["admin", "queue", query] as const,
    org: (id: string) => ["admin", "org", id] as const,
    job: (id: string) => ["admin", "job", id] as const,
    report: (id: string) => ["admin", "report", id] as const,
    messages: (query: QueryOf<"/admin/messages"> = {}) => ["admin", "messages", query] as const,
    thread: (id: string) => ["admin", "thread", id] as const,
    specialRequest: (id: string) => ["admin", "special-request", id] as const,
  },
} as const;
