import type { paths } from "../schema";

/** Endpoint-ийн query параметр: `QueryOf<"/jobs">`. */
export type QueryOf<P extends keyof paths> = paths[P] extends { get: { parameters: { query?: infer Q } } } ? NonNullable<Q> : never;

/** Хүсэлтийн JSON бие: `BodyOf<"/me/profile", "put">`. */
export type BodyOf<P extends keyof paths, M extends "post" | "put" | "patch"> = paths[P] extends Record<M, { requestBody?: { content: { "application/json": infer B } } }> ? B : never;
