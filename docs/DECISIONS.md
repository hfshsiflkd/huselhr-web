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
- `SalaryRange`: хугацаа зөвхөн «/ сар», өдрийн ажилд «/ өдөр» (content.md, SalaryRange README). `design/API-ENDPOINTS.md`-ийн
  `hour`-ийг гэрээнд оруулаагүй (2026.12.18 засвар: өмнө нь «/ цаг» нэмсэн байсныг хассан).
- `Toast` бүсийн нэр «Мэдэгдэл (F8)» (Radix Viewport). Design-д тодорхойгүй.
- `CompanyLogo`: лого байхгүй (`null`) эсвэл зураг ачаалагдахгүй (onerror) үед товчлол. Зураг хэсэг нь жижиг client компонент
  (`LogoImage`), бусад нь Server Component хэвээр (2026.12.18).

**Хэрэгслүүд**

- `/dev/ui` (компонент бүрийн төлөв), `/dev/preview?name=<Component>` (design preview-г апп-ын CSS-тэй localhost дээр
  харуулж харьцуулна). Хоёулаа зөвхөн dev орчинд ажиллаж, production-д 404 буцаана.
- `stylelint`: `color-no-hex`, `color-named` (`src/styles/ds/**`-ээс бусад бүх CSS). `npm run lint` нь ESLint ба stylelint-ийг ажиллуулна.
- Scaffold-ын `/` хуудсыг устгасан. Нүүр хуудас 3-р үе шатанд нэмэгдэх хүртэл `/` 404 буцаана.

## D-003 · Нийтийн хүрээ ба системийн хуудас (2026.12.18)

Үе шат 1, PR «layout + 404/500». Толгой, хөл, доод цэс нь `prototype-layout.css`-ийн `s-` классуудыг CSS Module +
токеноор дахин бичсэн. 390 / 834 / 1440 өргөнд `Sys-404-*`-тэй хэмжээ, байрлал нь пикселээр таарсан.

- Хөлийн баганууд: artboard-ын `div.s-col > a`-г `ul > li` болгосон (жагсаалт гэж уншигдана). Харагдах байдал ижил.
  Хуваагч шугамын `rgba(255,255,255,.12)` → `color-mix(in srgb, var(--on-dark) 12%, transparent)`.
- 404, 500-ийн гарчиг: artboard-д `h3`, хуудсанд өөр гарчиг байхгүй тул `h1` (класс нь `hr-empty__title` хэвээр,
  харагдах байдал ижил). Үүний тулд `EmptyState`-ийн `headingLevel`-д 1 нэмсэн.
- Sys-404-ийн «Нүүр хуудас», «Ажлын зар хайх» хоёулаа `/` руу очно: ажлын зарын жагсаалт нь нүүр хуудас (screens.json).
  Хайлтын талбар руу шууд очих эсэхийг 3-р үе шатанд шийднэ.
- Artboard-д 404 хуудсан дээр доод цэсний «Нүүр» идэвхтэй харагддаг. Бодит хуудсанд хаяг `/` биш тул идэвхгүй.
- Системийн хуудасны дээд, доод 64px зай токенд байхгүй: `calc(var(--space-32) * 2)`.
- `global-error.tsx` (root layout өөрөө алдаа гаргах үед) толгой, хөлгүй: алдаа тэдгээрээс гарсан байж болно.
  `error.tsx` нь зочны хүрээтэй Sys-500.
- `TabBar` зүйлсээ `role`-оор `config/nav.ts`-аас өөрөө авна (lucide icon функц тул Server Component-оос дамжуулж болохгүй).
  Уншаагүйн тоо `badges` prop-оор (href → тоо) ирнэ.
- `/dev/error`: Sys-500-ийг харах санаатай алдаатай зам, зөвхөн dev (production-д 404).
- Footer-ийн `[ИМЭЙЛ]`, `[УТАС]`, `[FACEBOOK ХАЯГ]`, `[ҮҮСГЭСЭН ОН]`, Sys-500-ийн `[УТАС]` орлуулагч хэвээр.

## D-004 · API гэрээ, mock, client давхарга (2026.12.18)

Үе шат 2, салбар `feat/p2-api-layer`. Дэлгэрэнгүй: `contracts/README.md` (таамагласан талбар, нээлттэй асуулт, mock нэвтрэлт).

- Гэрээ: `contracts/openapi.yaml` (OpenAPI 3.1, 60 үйлдэл = `design/API-ENDPOINTS.md`-ийн 59 + `GET /employer/jobs/{id}`).
  Төрөл openapi-typescript-ийн Node API-аар (`scripts/api-types.mjs`): CLI нь `redocly.yaml`-тай зөрчилддөг.
- Бүлэг = OpenAPI `tag` (15). `API_LIVE_ENDPOINTS`-д байгаа бүлэг `API_BASE_URL` руу, бусад нь mock. Server Component
  mock-ийг HTTP-гүй шууд дуудна (build үед ажиллана), хөтөч `/api/v1` BFF-ээр.
- `publicServerApi` cookie уншдаггүй (кэшлэх боломжтой хуудас), `serverApi` зөвхөн `session` үйлдэлд cookie дамжуулна.
- Production + mock бүлэг → `next.config.ts` ачаалахад build зогсоно. Production-д `loadMockHandler` нь тогтмол
  нөхцөлөөр шийдэгдэж mock модуль bundle-д орохгүй (production build-ийн гаралтаас шалгасан).
- Production биш орчинд бүх хуудсанд `X-Robots-Tag: noindex, nofollow`, `robots.txt`-д `Disallow: /`.
- Mock нэвтрэлтийн тусгай дугаарууд `src/mocks/handlers/auth.ts`-д (`MOCK_LOGIN`). `src/config/auth.ts`-д зөвхөн OTP,
  session-ий тохиргоо үлдсэн (backend-тэй хуваалцах утга).
- `StatusBadge` зарын төлөвийн түлхүүрийг гэрээнд тааруулсан: `published` → `open`. «Хугацаа дууссан» нь
  `closed` + `closeReason: expired` тул `jobDisplayStatus()`.
- «Хугацаа дууссан» зарыг тусдаа төлөв болгоогүй, ноорог (draft) төлөв нэмээгүй (artboard-д байхгүй).
- Prism (`npm run api:prism`) devDependency болгоогүй: `@stoplight/prism-cli@5.16.0` нь 9 audit (7 high)
  (faker, lodash, postman-collection) ба telemetry postinstall (`@scarf/scarf`) авчирдаг. `npm exec --ignore-scripts`-ээр
  хувилбарыг тогтоож ажиллуулна. Redocly CLI-ийн telemetry-г `redocly.yaml` ба CI-д унтраасан.
- ESLint `no-unused-vars`: `_` угтвартай ба `...rest`-ийн хажуугийн хувьсагчийг зөвшөөрнө (mock дотоод талбар хасах).
