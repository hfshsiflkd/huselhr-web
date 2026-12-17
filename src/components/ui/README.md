# UI компонентууд (`src/components/ui`)

Дизайн системийн (`design/design-system`) `hr-` классыг React-аар ороосон давхарга. Стиль нь бүхэлдээ
`src/styles/ds/bundle.css`-д байна. Энд зөвхөн markup, a11y, зан төлөв.

## Дүрэм

- **Бүтэц:** `src/components/ui/<Name>/index.tsx` + `<Name>.test.tsx`. Нэрлэсэн export (`export function Select`), default export ба
  нийтлэг barrel (`ui/index.ts`) хэрэглэхгүй. Импорт: `import { Select } from "@/components/ui/Select"`.
- **Markup:** `design/design-system/components/<Name>/preview.html` ба `README.md`-тэй ЯГ ижил `hr-` класс, элемент, үүр.
  - `is-hover`, `is-focus` нь preview-д төлөвийг дуурайлгах класс. Апп-д хэрэглэхгүй (`:hover`, `:focus-visible` ажиллана).
  - Жинхэнэ төлөвийн класс (`is-viewed`, `is-closed`, `is-new`, `is-error`, `is-done`, `is-uploading`, `is-dragover`, `is-disabled`)-ийг prop-оор тавина.
  - Preview дэх `style="…"` нь демогийн шат. Хуулахгүй. Хэрэгтэй хэв загвар bundle.css-д байхгүй бол **класс зохиохгүй**,
    `src/styles/ds-extensions.css`-д `hr-x-` угтвартай, зөвхөн токеноор нэмж, `docs/DECISIONS.md`-д бичнэ.
- **Props:** хувилбар, хэмжээг union type-аар (`variant?: "pri" | "sec"`). `className`, `style`-ийг гаднаас авахгүй
  (`Omit<…, "className" | "style">`). Native шинж чанарыг (`disabled`, `name`, `onChange` …) дамжуулна.
  React 19: `ref` нь энгийн prop (`ComponentPropsWithRef`), `forwardRef` хэрэглэхгүй.
- **Server / client:** hook, төлөв, event handler-ийг дотроо ашиглах, эсвэл Radix-тай бол л `"use client"`.
  Бусад нь Server Component (жишээ: Tag, Input, IconButton).
- **Давхарга:** Radix primitives (`@radix-ui/react-dialog`, `-popover`, `-dropdown-menu`, `-tabs`, `-toast`).
  Radix-ийн элементүүд дээр `hr-` классыг тавина, өөр стиль нэмэхгүй. Compound API: `Dialog.Root`, `Dialog.Content` …
- **Compound + Server Component:** хэсгүүдийг `"use client"` бүхий `parts.tsx`-д нэрлэсэн export болгоно. Директивгүй
  `index.ts` тэдгээрийг импортолж `export const Dialog = { Root, … }` гэж угсарна. Client модулийн объект руу
  (`Dialog.Root`) Server Component-оос хандвал RSC алдаа өгдөг тул энэ хуваалт хэрэгтэй (Dialog, Sheet, Menu, Popover).
- **Текст:** анхдагч текст монголоор, design-аас үгчлэн («Хаах», «Илгээж байна…»). `[..]` орлуулагчийг хэвээр үлдээнэ.
- **Дүрс:** `lucide-react`-аас нэрээр нь (`import { Search } from "lucide-react"`) авч `Icon`-оор зурна (`aria-hidden`).
  Зөвхөн дүрстэй товч бол `IconButton` (`label` заавал).
- **A11y:** `design/design-system/accessibility.md`. Товших талбай ≥44px (bundle.css хангана), шошго, `aria-*`.
- **Тест:** Vitest + Testing Library + user-event. Render, role/нэр (`getByRole(…, { name })`), гол `aria-*` ба төлөв, гарын үйлдэл.

## Жишиг хэрэгжүүлэлт

| Юу | Файл |
| --- | --- |
| Энгийн, server, union props | `Tag`, `Badge`, `IconButton`, `Icon`, `Spinner` |
| Client, native товч, loading | `Button` (`ButtonLink`, `ButtonDone`) |
| Талбар (шошго, hint, алдаа, `aria-describedby`) | `Field`, `Input` |
| Radix compound (`index.ts` + `parts.tsx`) | `Dialog`, `Sheet`, `Menu`, `Popover` |
| /dev/ui демо | `src/app/dev/ui/_demos/ButtonDemo.tsx`, хэрэгсэл `src/app/dev/ui/_kit/Demo.tsx` |
