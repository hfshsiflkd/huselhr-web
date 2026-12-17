# Төслийн шийдвэрүүд

`design/DECISIONS.md`-ийн (зөвхөн уншина) дараа гарсан, хэрэглэгчийн баталсан шийдвэрүүд энд бичигдэнэ.
Хоёр файл зөрвөл **энэ файл давуу**. Шинэ шийдвэрийг доор `D-NNN` дугаартай нэмнэ. Хуучныг устгахгүй:
өөрчлөгдвөл «Хүчингүй болсон: D-NNN» гэж тэмдэглэнэ.

## D-001 · Утасны цэс доод цэсэнд (2026.12.17)

Шийдэгдсэн асуулт: `design/DECISIONS.md` → Нээлттэй асуулт 3.

**Шийдвэр**

- Утасны (≤767px) бүх хуудсанд толгой хэсэгт цэсний товч гаргахгүй.
- Доод цэсний 5 дахь зүйл нь «Цэс» (lucide `menu`). Түүнийг дарахад цэсний Sheet нээгдэнэ (`Dlg-Menu-M`), яг `Pub-Home-M` шиг.
- Таблет (768–1099) ба desktop (≥1100) хувилбарт өөрчлөлт орохгүй. Админ зөвхөн desktop тул хамаарахгүй.
- Туг: `src/config/site.ts` → `siteConfig.mobileMenuInTabBar`, анхдагч утга нь `true`.
  `false` болговол artboard-ын анхны хувилбар (толгойн цэсний товч, 4 зүйлтэй доод цэс) руу буцна.

**Artboard-тай харьцуулахад зөвшөөрөгдсөн зөрүү**

- 62 утасны artboard-ын 59-д нь толгойн «Цэс» товч бий (байхгүй гурав нь: `Gateway-M`, `Pub-Home-M`, `Sys-Maintenance-M`).
  Энэ товч байхгүй байгааг зөрүү гэж тооцохгүй.
- 4 зүйлтэй доод цэсүүдэд 5 дахь «Цэс» нэмэгдэнэ:
  - Зочин: Нүүр | Хадгалсан | Зар оруулах | Нэвтрэх | **Цэс** (15 artboard)
  - Ажил горилогч: Нүүр | Хадгалсан | Мэдэгдэл | Миний | **Цэс** (10 artboard)
  - Ажил олгогч: Нүүр | Зарууд | Өргөдөл | Самбар | **Цэс** (13 artboard)
- Доод цэсгүй утасны хуудсууд (Gateway, Засвар үйлчилгээ, цонхнууд) хэвээр үлдэнэ.

**Нээлттэй**

- `Dlg-Menu-M` нь зөвхөн «Цэс / Зочин» хувилбарыг харуулдаг. Нэвтэрсэн ажил горилогч, ажил олгогчийн Sheet-ийн
  агуулгыг 5, 6-р үе шатанд тодорхойлж, энд нэмж бичнэ.

## D-002 · Дизайн системийн React давхарга (2026.12.17)

Үе шат 1, PR «компонентууд + /dev/ui». Artboard, preview-ээс зөрсөн буюу design-д байхгүй байсан зүйлс.

**Өргөтгөл класс (`src/styles/ds-extensions.css`)**

bundle.css-д байхгүй боловч preview-ийн inline style эсвэл artboard-д хэрэгтэй хэв загварыг `hr-x-` угтвартай
класс болгосон. Зөвхөн токен ашиглана. Шалтгааныг класс бүрийн дээр тайлбарт бичсэн:

- Талбар ба цонх: `hr-x-control` (Input/Select-ийн spinner), `hr-x-dialog-desc`, `hr-x-sheet-desc`, `hr-x-confirm-desc`.
- Давхарга: `hr-x-layer` (Radix Popper-ийн z-index), `hr-x-popover` (390px, утсанд 100vw − 2·8px),
  `hr-x-popover-action`, `hr-x-popover-loading`, `hr-x-menu-head`.
- Маягт: `hr-x-hint-busy`, `hr-x-toggle-label`, `hr-x-radio-error`, `hr-x-otp-resend`, `hr-x-file-opt`, `hr-x-file-progress`.
- Карт: `hr-x-job-company` (2 мөр), `hr-x-company-head-body`, `hr-x-company-head-tags`, мөн `.hr-job__top > .hr-iconbtn`
  (44px хадгалах товчийг гарчгийн мөртэй тэгшилнэ).
- Skeleton, Pagination, LoadMore: `hr-x-skel-*`, `hr-x-pager-link` (холбоос хэлбэрийн хуудаслалт), `hr-x-pager-gap` («…»),
  `hr-x-loadmore-error`.
- Preview-ийн токенгүй 6px зайг `--space-8` болгосон. Токенгүй 12px margin, `min-width:200px`-ийг хассан.

**Компонентын шийдвэрүүд**

- `Icon`: 16/18/20/24 дээр 12 (таг) ба 14 (алдааны текст, chip хасах) нэмсэн. Хэмжээ нь preview-ийн SVG-тэй ижил.
- `Button` нь hook-гүй, `"use client"`-гүй. Server Component-оос lucide icon (функц) дамжуулах боломжтой.
  Ачаалж буй үед `aria-busy`, spinner, «Илгээж байна…» харуулж, `onClick`-ийг таслана.
- Compound компонент (Dialog, Sheet, Menu, Popover, Tabs): `parts.tsx` (`"use client"`) + `index.ts` (directive-гүй объект).
  RSC нь client модулийн экспорт дотор цэгээр хандахыг (`Dialog.Root`) зөвшөөрдөггүй тул ингэж хуваасан.
- `Field`: шошгоны элемент hint, алдааг ороодог тул нэр нь `aria-labelledby` (зөвхөн `hr-label`)-аар өгөгдөнө.
  Hint, алдаа нь `aria-describedby`-д орно.
- `ConfirmDialog`: гарчиг нь биеийн дотор байгаа `ConfirmDialog/preview.html`-ийг баримталсан (`Dlg-Confirm` artboard-д толгойд).
  Фокус «Болих» дээр очно, `role="alertdialog"`.
- `StatusBadge` санал: `declined`, `expired` → `outline` тон. Design-д тодорхойгүй тул таамаг, 6-р үе шатанд шалгана.
- `SalaryRange`: API-ийн `hour` хугацаанд «/ цаг» нэмсэн (artboard-д зөвхөн «/ сар», «/ өдөр»).
- `Toast` бүсийн нэр «Мэдэгдэл (F8)» (Radix Viewport). Design-д тодорхойгүй.
- `CompanyLogo`: зураг ачаалагдахгүй үед эхний үсэг рүү буцах (onerror) хэсгийг хийгээгүй. Бодит лого 2-р үе шатанд API-аас ирэхэд нэмнэ.

**Хэрэгслүүд**

- `/dev/ui` (компонент бүрийн төлөв), `/dev/preview?name=<Component>` (design preview-г апп-ын CSS-тэй localhost дээр
  харуулж харьцуулна). Хоёулаа зөвхөн dev орчинд ажиллаж, production-д 404 буцаана.
- `stylelint`: `color-no-hex`, `color-named` (`src/styles/ds/**`-ээс бусад бүх CSS). `npm run lint` нь ESLint ба stylelint-ийг ажиллуулна.
- Scaffold-ын `/` хуудсыг устгасан. Нүүр хуудас 3-р үе шатанд нэмэгдэх хүртэл `/` 404 буцаана.
