/**
 * Compound API (`Tabs.Root`, `Tabs.List`, `Tabs.Tab`, `Tabs.Panel`). Хэсгүүд нь "use client" модульд (parts.tsx).
 * Энэ файл директивгүй тул Server Component-оос ч `Tabs.X` гэж хандаж болно
 * (client модулийн объект руу "dot" хийх нь RSC-д алдаа өгдөг). Menu-тэй ижил бүтэц.
 */
import { List, Panel, Root, Tab } from "./parts";

export { TabsNav } from "./parts";
export type { TabsListProps, TabsNavItem, TabsNavProps, TabsPanelProps, TabsRootProps, TabsTabProps } from "./parts";

export const Tabs = { Root, List, Tab, Panel };
