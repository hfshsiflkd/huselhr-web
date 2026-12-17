/**
 * Compound API (`Popover.Root`, `Popover.Content` …). Хэсгүүд нь "use client" модульд (parts.tsx) байна.
 * Энэ файл директивгүй тул Server Component-оос ч `Popover.X` гэж хандаж болно
 * (client модулийн объект руу "dot" хийх нь RSC-д алдаа өгдөг).
 */
import { Root, Trigger, Content, Action, Close } from "./parts";

export type { PopoverContentProps } from "./parts";
export { NotificationItem, type NotificationItemProps } from "./NotificationItem";

export const Popover = { Root, Trigger, Content, Action, Close };
