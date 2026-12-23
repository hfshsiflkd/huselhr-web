# ХҮСЭЛ HR: frontend

Монголын Борлуулагчдын Холбоо НҮТББ-ын дэргэдэх ХҮСЭЛ HR хөдөлмөр зуучлалын (борлуулалт, түгээлтийн салбар)
ажлын зарын сайтын frontend. Next.js 16.5 (App Router, Turbopack) ба React 19 дээр бүтсэн.

Backend-ийг тусдаа хөгжүүлж байгаа. Frontend өгөгдлийг эхлээд JSON mock-оос авч, backend-ийн бүлэг бүр
бэлэн болох тусам `API_LIVE_ENDPOINTS` орчны хувьсагчаар жинхэнэ API руу шилжинэ.

> Одоогийн байдал: суурь, дүрэм, төлөвлөгөө бэлэн. Хуудсуудыг [docs/PLAN.md](docs/PLAN.md)-ийн үе шатын дагуу хийнэ.

## Шаардлага

- Node.js **≥ 20.9** (хөгжүүлэлтэд 26.x ашиглаж байгаа), npm 11
- Git, GitHub CLI (`gh`): PR-аар ажиллахад

## Ажиллуулах

```bash
npm install
npm run dev      # http://localhost:3000
```

| Команд | Юу хийх |
| --- | --- |
| `npm run dev` | Хөгжүүлэлтийн сервер (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Build-ийг ажиллуулах |
| `npm run lint` | ESLint + stylelint |
| `npm run typecheck` | TypeScript шалгалт |
| `npm test` | Vitest компонент тест |
| `npm run e2e:build` | E2E-д зориулсан build (staging, тогтмол огноо) |
| `npm run e2e` | Playwright: урсгал (3 хөтөч × 3 өргөн), axe, дэлгэцийн зураг. Анх `npx playwright install` |
| `npm run lighthouse` | Lighthouse, утасны горим, 6 хуудас (`e2e:build`-ийн дараа). Chrome эсвэл `CHROME_PATH` хэрэгтэй |
| `npm run analyze` | Хуудас бүрийн JS-ийн бүрдэл (`next analyze`) |
| `npm run api:usage` | Код дахь API дуудлага бүр гэрээнд байгаа эсэх, гэрээний хэрэглэгдээгүй үйлдэл |
| `npm run api:smoke -- --base=<URL>` | Backend гэрээг биелүүлж байгааг шалгана (`docs/GO-LIVE.md`) |
| `npm run check:placeholders` | `src/config`-д бодит утга хүлээж буй `[..]` орлуулагч. Production build-ийг зогсооно |
| `npm run api:docs` | API-ийн баримтыг `docs/api.html`-д үүсгэнэ (Redocly) |

Бусад `api:*` тушаал: [contracts/README.md](contracts/README.md).

## Засварын горим

`MAINTENANCE_MODE=1` бол бүх хуудас Sys-Maintenance, `/api/v1` JSON алдаа буцаана (хоёулаа HTTP 503, `Retry-After`). Дуусах цагийг
`MAINTENANCE_WINDOW="2026-12-20T02:00:00+08:00/2026-12-20T05:00:00+08:00"` хэлбэрээр өгвөл хуудсанд харагдана. Vercel дээр утгыг
өөрчилсний дараа дахин deploy хийнэ (D-019).

## Орчны хувьсагчид

`.env.local` файлд бичнэ (git-д орохгүй). Код эдгээрийг 2-р үе шатнаас эхэлж уншина.
Тайлбарын эх сурвалж: [design/API-ENDPOINTS.md](design/API-ENDPOINTS.md).

| Хувьсагч | Жишээ | Тайлбар |
| --- | --- | --- |
| `NEXT_PUBLIC_ENV` | `development`, `preview`, `staging`, `production` | Орчин |
| `API_BASE_URL` | `https://api.[ДОМЭЙН]/v1` | Backend хаяг (зөвхөн сервер тал) |
| `API_LIVE_ENDPOINTS` | `jobs,taxonomies` | Backend-ээс авах бүлгүүд. Хоосон бол бүгд mock |
| `NEXT_PUBLIC_SITE_URL` | `https://[ДОМЭЙН]` | Canonical, sitemap, хуваалцах холбоос |

Production build mock бүлэгтэй үлдвэл алдаа өгч зогсоно. Backend холбогдох хүртэл сайтыг зөвхөн staging-д
(нууц үгтэй, noindex) байрлуулна.

## Бүтэц

```
src/app/(public)      нийтийн хуудсууд
src/app/(seeker)      /me/*: ажил горилогч
src/app/(employer)    /employer/*: ажил олгогч
src/app/(admin)       /admin/*: зуучлалын ажилтан (зөвхөн desktop)
src/app/api/v1        BFF Route Handlers: mock эсвэл жинхэнэ API руу дамжуулна
src/components/ui     дизайн системийн (`hr-` класс) React компонентууд
src/components/layout толгой, footer, доод цэс, самбарын цэс
src/lib/api           төрөлжсөн API функцууд (компонентууд өгөгдлийг зөвхөн эндээс авна)
src/mocks             mock fixture
src/config            тохиргоо ба тугууд (site.ts, auth.ts …)
contracts/            openapi.yaml: frontend ба backend-ийн гэрээ
docs/                 төлөвлөгөө, шийдвэр, тайлан
tests/e2e/            e2e тест
design/               дизайны хүлээлгэн өгсөн багц (зөвхөн уншина)
```

## Баримт бичиг

| Файл | Агуулга |
| --- | --- |
| [docs/PLAN.md](docs/PLAN.md) | 9 үе шат, 68 дэлгэц бүрийн хуваарь |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Design-ийн дараа батлагдсан шийдвэрүүд |
| [CLAUDE.md](CLAUDE.md), [AGENTS.md](AGENTS.md) | Хөгжүүлэлтийн дүрэм (AI агентад ч мөн) |
| [design/README.md](design/README.md) | Дизайны багцын тайлбар, эх сурвалжийн эрэмбэ |
| [design/SCREENS.md](design/SCREENS.md) | Дэлгэц ↔ URL ↔ artboard |
| [design/DECISIONS.md](design/DECISIONS.md) | Дизайны батлагдсан шийдвэрүүд, нээлттэй асуултууд |
| [design/design-system/README.md](design/design-system/README.md) | Токен, компонент, агуулга, хүртээмжийн дүрэм |
| [design/API-ENDPOINTS.md](design/API-ENDPOINTS.md) | API гэрээний ноорог, холболтын загвар |

## Ажлын урсгал

- `main`-д шууд commit хийхгүй: `feat/<үе>-<нэр>` салбар → Pull Request → нэгтгэх.
- Дэлгэц бүрийг 390 / 834 / 1440 өргөнд artboard-тай харьцуулна. WCAG 2.2 AA мөрдөнө.
- UI текст монгол кириллээр, artboard-тай үгчлэн ижил. `[..]` орлуулагчийг бодит утгаар солихгүй.
- Хувийн мэдээллийг localStorage болон URL-д хадгалахгүй.
