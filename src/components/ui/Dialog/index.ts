/**
 * Compound API (`Dialog.Root`, `Dialog.Content` …). Хэсгүүд нь "use client" модульд (parts.tsx) байна.
 * Энэ файл директивгүй тул Server Component-оос ч `Dialog.X` гэж хандаж болно
 * (client модулийн объект руу "dot" хийх нь RSC-д алдаа өгдөг).
 */
import { Root, Trigger, Content, Body, Footer, Close, Description } from "./parts";

export type { DialogContentProps } from "./parts";

export const Dialog = { Root, Trigger, Content, Body, Footer, Close, Description };
