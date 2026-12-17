/**
 * Compound API (`Menu.Root`, `Menu.Content` …). Хэсгүүд нь "use client" модульд (parts.tsx) байна.
 * Энэ файл директивгүй тул Server Component-оос ч `Menu.X` гэж хандаж болно
 * (client модулийн объект руу "dot" хийх нь RSC-д алдаа өгдөг).
 */
import { Root, Trigger, Content, Header, Item, LinkItem, Separator } from "./parts";

export type { MenuContentProps, MenuItemProps, MenuLinkItemProps } from "./parts";

export const Menu = { Root, Trigger, Content, Header, Item, LinkItem, Separator };
