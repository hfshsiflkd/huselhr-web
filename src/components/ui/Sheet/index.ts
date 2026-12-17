/**
 * Compound API (`Sheet.Root`, `Sheet.Content` …). Хэсгүүд нь "use client" модульд (parts.tsx) байна.
 * Энэ файл директивгүй тул Server Component-оос ч `Sheet.X` гэж хандаж болно
 * (client модулийн объект руу "dot" хийх нь RSC-д алдаа өгдөг).
 */
import { Root, Trigger, Content, Body, Footer, Close, Description } from "./parts";

export type { SheetContentProps } from "./parts";

export const Sheet = { Root, Trigger, Content, Body, Footer, Close, Description };
