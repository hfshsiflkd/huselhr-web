# API гэрээ (v0)

`openapi.yaml`: OpenAPI 3.1, 77 үйлдэл:

- 59 нь `design/API-ENDPOINTS.md`-ээс (үүнээс админы 10 нь тэнд өөрөө санал тул мөн `x-status: proposed`);
- 1 нь нэмэлт: `GET /employer/jobs/{id}` (зар засах маягтыг бөглөхөд хэрэгтэй);
- 17 нь artboard-аас санал болгосон, `x-status: proposed` гэж тэмдэглэсэн (доор «Санал болгосон endpoint»).

Backend-тэй тохирох хүртэл **v0**: нэр, талбар өөрчлөгдөж болно.

| Тушаал | Юу хийдэг |
| --- | --- |
| `npm run api:lint` | Redocly lint (`redocly.yaml`, telemetry унтраалттай) |
| `npm run api:types` | `src/lib/api/schema.d.ts`-ийг дахин үүсгэнэ (openapi-typescript) |
| `npm run api:check` | `schema.d.ts` гэрээтэй таарч байгаа эсэх (CI-д ажиллана) |
| `npm run api:usage` | Код дахь дуудлага бүр гэрээнд байгаа эсэх. Хэрэглэгдээгүй үйлдэл `x-unused: true` байх ёстой (CI-д ажиллана) |
| `npm run api:examples` | `contracts/examples/*.json`-ийг mock-оос дахин үүсгэнэ. `npm test` зөрүүг алдаа гэж үзнэ |
| `npm run api:docs` | `docs/api.html` (Redocly). Build-ийн хэсэг биш |
| `npm run api:smoke -- --base=<URL> [--groups=jobs,taxonomies] [--write]` | Ажиллаж буй backend-ийн хариуг гэрээтэй тулгана (`docs/GO-LIVE.md`) |
| `npm run api:prism` | Prism mock сервер, порт 4010 (суулгалгүй, `npm exec`-ээр, хувилбар 5.16.0 тогтмол) |

Гэрээ өөрчлөгдвөл: `openapi.yaml` засна → `npm run api:types` → `npx vitest run src/mocks src/lib/api` (mock хариу бүр
гэрээний schema-тай таарч байгааг шалгана) → `npm run api:examples` → `npm run api:docs`.

`examples/` дахь хүсэлт, хариу бүр mock fixture-ээс гарсан бөгөөд `openapi.yaml`-д `$ref`-ээр холбогдсон. Redocly lint жишээ
бүрийг схемтэй нь тулгаж, гэрээнд бичээгүй талбарыг ч алдаа гэж үзнэ.

## Frontend хэрхэн холбогддог

- Бүлэг (`src/lib/api/groups.ts`) = OpenAPI `tag`. 15 бүлэг: `taxonomies, jobs, companies, auth, profile, applications,
  saved, alerts, offers, employer, employerJobs, employerApplications, candidates, misc, admin`.
- `API_LIVE_ENDPOINTS=jobs,taxonomies` + `API_BASE_URL=…` → эдгээр бүлэг жинхэнэ backend руу, бусад нь mock хэвээр.
  Компонент өөрчлөхгүй. `*` = бүгд live.
- Хөтөч → `/api/v1/*` (BFF, `src/app/api/v1/[...path]/route.ts`) → live бол `API_BASE_URL` руу дамжуулна (method, query,
  body, Cookie; Set-Cookie буцаана, `Domain`-ийг хасна; hop-by-hop толгой хасна; 10 сек timeout → 504).
- Server Component → `serverApi` / `publicServerApi` (`src/lib/api/server.ts`): live бол дээрхтэй ижил proxy, mock бол
  handler-ийг шууд дуудна (HTTP-гүй, build үед ажиллана). `public` үйлдэлд cookie дамжуулахгүй.
- Хариу бүрт `x-hr-source: live | mock`. `/dev/api` хуудас бүлэг бүрийн эх үүсвэрийг харуулна (зөвхөн dev).
- `NEXT_PUBLIC_ENV=production` үед mock бүлэг үлдвэл `next.config.ts` ачаалахад build зогсоно. Production bundle-д
  mock код орохгүй (`src/lib/api/mock-loader.ts`).

## Mock (зөвхөн development, staging, preview)

- Өгөгдөл: `src/mocks/fixtures/*.json`, `node scripts/gen-fixtures.mjs src/mocks/fixtures`-ээр үүсгэнэ (JSON-ийг гараар
  засахгүй). Хүн, байгууллагын мэдээлэл бүгд `[..]` орлуулагч. Огноо «өнөөдөр» рүү шилжинэ (fixture-ийн суурь өдөр
  2026-12-17).
- Тоо artboard-тай таарна: 23 зар, нийтийн нээлттэй 18 (Нүүр «1–8 / 18 зар», утсанд «Цааш үзэх (10)»), 7 байгууллагад;
  8 дахь байгууллага (`company-8`) хүлээгдэж буй, нэг ноорогтой. Горилогчийн «Танд тохирох зар» 6.
- Бичих үйлдэл санах ойд хадгалагдана, сервер дахин эхлэхэд анхны байдалдаа орно.
- Dev горимд: 150–400 мс саатал, `?mockError=1` → 500, `?mockEmpty=1` → хоосон жагсаалт. Хуудасны хаягт бичвэл
  (`/me/saved?mockEmpty=1`) browser client унших хүсэлт бүрт дамжуулна (`/me`, `/taxonomies`-оос бусад).

**Mock нэвтрэлт** (OTP код сервер консолд `[mock] Нэг удаагийн код (...)` гэж хэвлэгдэнэ):

| Оролт | Үр дүн |
| --- | --- |
| Утас `00000000` | Админ |
| Утас `11111111` | Шинэ горилогч (анкетгүй, `isNewUser: true`) |
| Бусад 8 оронтой утас | Демо горилогч (`seeker-1`, бүрэн анкет) |
| Регистр `0000000` | 404 «бүртгэлгүй байгууллага» |
| Регистр `1111111` | Баталгаажаагүй (хүлээгдэж буй) байгууллага (`company-8`, ноорог зартай) |
| Бусад 7 оронтой регистр | Демо байгууллага (`company-1`, баталгаажсан) |

`MOCK_OTP_CODE` өгвөл код санамсаргүй биш, тогтмол байна (E2E, `next start`).

OTP: `src/config/auth.ts` (6 орон, 5 мин, 5 оролдлого, 15 мин хаалт, 60 сек дахин илгээх). Амжилттай бол
`hr_session` cookie (HttpOnly, SameSite=Lax, 7 хоног).

## Artboard-аас таамагласан талбарууд (backend-тэй тохирох)

`design/API-ENDPOINTS.md`-д байхгүй, artboard дээр харагдсанаас гаргасан:

1. **Зар (`Job`)**: `urgent`, `isNew`, `tags` (жишээ «Туршлага шаардахгүй»), `workDays`, `workMode`, `viewer.saved`,
   `viewer.applied`, `closeReason` (`hired | expired | manual | admin`).
2. **Зарын жагсаалт**: `facets` (тоо нь тухайн хэмжээсийн өөрийн шүүлтгүйгээр), `stats.openJobs`, `stats.companies`,
   `tab` (`all | new | daily | internship`), `includeNegotiable` (анхдагч `true`), `quick[]` (түргэн шүүлтүүрийн id).
3. **Ажил олгогчийн зар (`EmployerJob`)**: `orderCode` («ЗХ-…»), `viewCount`, `applicationCount`, `rejectReason`.
4. **«Хугацаа дууссан»** тусдаа төлөв биш: `status: closed` + `closeReason: expired`.
5. **Ноорог (`draft`)**: Emp-Post-ийн «Ноорог хадгалах». Зөвхөн ажил олгогчийн талд (`EmployerJobStatus`,
   `EmployerJobDraft`). `POST/PUT /employer/jobs`-д `draft: true` + `title` л заавал, бусад талбар бөглөсөн бол шалгана.
   `draft: false`-аар бүрэн илгээвэл ижил id-тай `pending` зар болно. Нийтийн `/jobs`, админы дараалалд орохгүй.
   Илгээсэн зарыг ноорог болгохгүй (409). Нийтийн `JobStatus`-д draft байхгүй.
6. **Цалингийн `period`** нь `month | day` (D-002). Өдрийн ажил (`schedule=daily`) үед `day`. Шүүх, эрэмбэлэхэд
   өдрийн цалинг хэрхэн харьцуулах нь доорх backend асуултад.
7. **Анкет (`Profile`)**: `completeness` + `completenessItems` (жин), `activeUntil`, `salaryExpectation` (шатлал,
   taxonomy `salaryExpectations`), `fullName` нэг талбар (овог, нэр тусдаа биш).
8. **Товч бүртгэл**: маягт 7 талбартай (`ProfileInput`-ийн `kind`-аас бусад заавал талбар). Dlg-Register-ийн «8 асуулт»-ыг
   апп-д «7 асуулт» гэж бичнэ (`src/config/registration.ts`, D-005).
9. **Тохирох горилогч (`matchScore`)**, `CandidateCard.highlights`, `contactVisible` (өргөдөл гаргасан эсвэл санал
   хүлээн авсан үед л холбоо барих мэдээлэл харагдана).
10. **Админы дараалал**: `AdminQueueItem.dueAt`, `overdue` (SLA). Зорилт (Admin-Home): байгууллага 1 ажлын өдөр (mock 24 ц),
    зар 4 ц, мэдээлэл 2 ц. Мессеж 24 ц, тусгай хүсэлт `validUntil` хүртэл (таамаг). Мөр бүрт `decided` (хэн, хэзээ шийдсэн). `AdminJob.flags` (жишээ `age_limit`), `resubmittable`.
11. **Гомдол (`JobReportInput`)**: нэвтрээгүй хүн ч илгээж болно (нэргүй, `security: [{}, cookieAuth]`)
    гэж үзсэн.
12. **Лого**: 2MB, PNG/JPG/SVG (дизайн системийн CompanyLogo README; Emp-Org artboard-ын «1MB»-ээс давуу).
    CV: 5MB, PDF/DOC/DOCX. Утга `src/config/uploads.ts`-д.
13. **Онцлох ажил олгогч**: дараалал mock-д `featuredRank` (Pub-Home-ийн дараалал). Backend хэрхэн сонгохыг шийднэ.

## Санал болгосон endpoint (`x-status: proposed`)

`design/API-ENDPOINTS.md`-д байхгүй, artboard-д хэрэгтэй. Mock ба гэрээний тест бий, backend батлах хүртэл нэр,
хэлбэр өөрчлөгдөж болно.

| Үйлдэл | Artboard | Тайлбар |
| --- | --- | --- |
| `PATCH /me/profile` | Seeker-Anket | Анкетын нэг хэсгийг шинэчлэх |
| `POST /me/profile/deletion-code` | Seeker-Settings | Устгах код илгээх |
| `POST /me/offers/{id}/propose` | Seeker-Offers | Өөр цаг санал болгоно. `candidateSlot` хадгалагдана, ажил олгогчид мэдэгдэнэ. |
| `GET /me/matches` | Seeker-Match | «Танд тохирох зар», хуудаслалттай. `basis` = анкетын мэргэжил, байршил |
| `POST /me/profile/cv` | Seeker-Profile, Dlg-Apply | `multipart/form-data`, `file`. PDF, DOC, DOCX · 5MB |
| `DELETE /me/profile/cv` | Seeker-Profile | CV-г анкетаас хасна |
| `PATCH /me/alerts/{id}` | Seeker-Alerts | Асаах/унтраах (`enabled`), давтамж, суваг |
| `POST /employer/org/logo` | Emp-Org | `multipart/form-data`, `file`. PNG, JPG, SVG · 2MB. Шууд солигдоно |
| `GET /employer/org/contract` | Emp-Contract | Зөвшөөрсөн гэрээний PDF (`application/pdf`) |
| `DELETE /employer/jobs/{id}` | Emp-Ads | Зөвхөн ноорог устгана (204). Илгээсэн зард 409 |
| `GET /employer/applications/export` | Emp-Apps | «CSV татах» (`text/csv`, UTF-8 BOM). Жагсаалттай ижил шүүлт |
| `GET /employer/candidates/{id}/cv` | Dlg-Cand | CV татах. Зөвхөн `contactVisible` үед, үгүй бол 403 |
| `POST /employer/messages/read` | Emp-Msgs | Мессежийг уншсан болгоно (`/me`-ийн `messagesUnread` арилна) |
| `POST /admin/search` | Admin-Home (толгойн хайлт) | Байгууллага, зар, утас, код. Утас URL-д орохгүйн тулд POST |
| `GET /admin/messages/{id}` | Admin-Msgs | Нэг харилцаа (дарааллаас нээх, хариулсны дараа харуулах) |
| `PATCH /admin/messages/{id}` | Admin-Msgs | «Шийдсэн гэж тэмдэглэх» (`status: resolved`) |
| `POST /admin/messages/{id}/replies` | Adm-Messages | Хариулт → харилцаа `answered`, нөгөө талд мэдэгдэл |

## Backend-ээс асуух

Нэгтгэсэн, дугаарласан жагсаалт: [`docs/BACKEND-HANDOFF.md`](../docs/BACKEND-HANDOFF.md) «Нээлттэй асуулт». Доорх нь үе шат бүрийн
дэлгэрэнгүй тэмдэглэл.

- Дээрх 17 санал болгосон endpoint-ыг батлах эсвэл өөр хэлбэр санал болгох.
- **Өдрийн цалин**: `salaryMin/salaryMax` шүүлт, `sort=salary` эрэмбэд өдрийн цалинг (`period: day`) сард хэрхэн
  шилжүүлэх вэ? Mock одоогоор ×22 (сард 22 ажлын өдөр) гэж таамагласан. Artboard-д энэ дүрэм бичигдээгүй.
- **Түр зогссон зар** (D-006): `GET /jobs/{id}` нь `paused` зарыг бүх хүнд «Энэ зар түр зогссон» мэдэгдэлтэй буцаана
  (mock, гэрээ). 404 буцаах уу? Хуучин линк, хадгалсан зар эвдрэхгүйн тулд харуулахыг санал болгож байна.
- Ноорог зарыг тусад нь (`EmployerJobDraft`) хадгалах уу, нэг хүснэгтэд `status: draft`-аар уу (гэрээнд ялгаа гарахгүй).
- `GET /employer/applications/{id}` (нэг өргөдлийн дэлгэрэнгүй) хэрэгтэй эсэх.
- `design/API-ENDPOINTS.md`-д цалингийн `period`-д `hour` хэвээр байна (D-002-оор хассан). Тэр файлыг бид засахгүй
  (design/ зөвхөн унших), backend-д мэдэгдэнэ.

### 5-р үе шатны гэрээний санал

- `PATCH /me/profile` нь `ProfileInput`-ийн зөвхөн өөрчилсөн талбаруудыг хүлээн авна. Хэсэг хадгалах үед бусад хэсэг болон CV хэвээр үлдэнэ.
- `POST /me/profile/deletion-code` нь нэвтэрсэн хэрэглэгчийн бүртгэлтэй утсанд устгах зориулалттай код илгээнэ.
- `DELETE /me/profile` хүсэлтийн JSON биед `code` заавал өгнө. Нэвтрэх код ашиглахгүй. Амжилттай бол бүх сессийг дуусгаж cookie-г арилгана.
  DELETE хүсэлтийн биеийг backend ба дамжуулагч дэмжих эсэхийг батлуулна.
- `POST /me/offers/{id}/propose` («Өөр цаг санал болгох»): санал `new` төлөвтэй хэвээр, `candidateSlot` хадгалагдана. Ажил олгогч
  энэ цагийг хэрхэн батлах (шинэ санал илгээх үү, тусдаа «зөвшөөрөх» үйлдэл үү), `respondBy` сунгагдах эсэхийг тохирно.

### 6-р үе шатны гэрээний санал

- `POST /employer/org/logo`: SVG доторх скриптийг backend цэвэрлэх үү? Frontend логог зөвхөн `<img>`-ээр харуулна. `PUT /employer/org`-д
  `logoUrl` орхивол одоогийн лого хэвээр.
- `GET /employer/org/contract`: зөвшөөрсөн хувилбарыг (код, огноо, хэн) PDF болгож өгөх үү, эсвэл бүх байгууллагад ижил загвар файл уу?
- `EmployerJob`-д `slug` (нийтийн хаяг), `resubmittable` («Засаад дахин илгээх» боломжтой эсэх) нэмэв. Дахин илгээх боломжгүй
  зарын шалтгааныг ажил олгогчид хэрхэн мэдэгдэх вэ?
- Emp-Post маягтад туршлага, бүтээгдэхүүн, үйлчлэх бүс, ажлын хуваарь, урамшуулал, нэмэлт хангамж байхгүй ч зарын дэлгэрэнгүйд
  харагдана. Эдгээрийг хэн бөглөх вэ (зуучлалын ажилтан уу)? Засахад frontend одоо байгаа утгыг хэвээр буцааж илгээнэ.
- Нийтлэгдсэн зарыг засвал `pending` болж нийтийн жагсаалтаас түр хасагдана (mock). Хуучин хувилбарыг нийтэд үлдээх үү?
- `GET /employer/applications/export`: CSV-д нэр, утас орно. Татсан бүрийг audit log-д бичих үү? Файлын нэрэнд хувийн мэдээлэл
  орохгүй. `=`, `+`, `-`, `@`-аар эхэлсэн нүдийг томьёо болгохгүйгээр (`'`) бичнэ.
- `PATCH /employer/applications/{id}`: `status: interview` үед `interview` (цаг, хэлбэр, хаяг) заавал. Цаг нь горилогчтой урьдчилан
  тохирсон гэж үзсэн; горилогч өөр цаг санал болгох боломж хэрэгтэй юу? Анкет нээхэд `new` өргөдөл `seen` болно (frontend илгээнэ).
- `matchScore`-ийг хэрхэн бодох вэ (жин, шинэчлэх мөч)? Товч бүртгэлд `null`.
- **Мессеж realtime**: frontend 30 секунд тутам дахин асууна (polling). WebSocket эсвэл SSE өгөх боломжтой юу?

### 7-р үе шатны гэрээний санал

- `GET /admin/queue`: `q` параметрийг хассан (утас, регистр URL, логт үлдэхээс сэргийлж `POST /admin/search` болгов). `type` + `status`
  нь хэсгийн табуудыг өгнө: `org_verification` (`pending | verified | rejected`), `report` (`new | resolved`),
  `special_request` (`active | closed`). `status` өгөөгүй бол зөвхөн хийх ажлууд.
- `AdminQueueItem.org`, `report`, `specialRequest`, `orgName`, `code`, `requesterType`: хүснэгтийн багануудад мөр бүрээр дахин хүсэлт
  явуулахгүйн тулд нэмэв. Өөр нэртэй байж болно.
- Баталгаажаагүй байгууллагын `pending` зар хянах дараалалд орохгүй, байгууллага баталгаажмагц орно (Admin-Orgs). Ийм зарыг нийтлэхийг оролдвол 409.
- **Хуваарилалт**: «Надад оноосон» шүүлтийн `assigneeId`-г хэн, хэзээ оноох вэ? Artboard-д оноох үйлдэл байхгүй. Mock дээр ажлыг шийдсэн,
  хариулсан ажилтанд оногдоно. Хоёр ажилтан нэг ажлыг зэрэг шийдвэл 409 буцаахыг санал болгож байна.
- «Байгууллагыг түр хаах» (`close_job_suspend_org`): mock `verificationStatus: rejected` болгодог. Тусдаа `suspended` төлөв хэрэгтэй юу?
  Тухайн байгууллагын бусад нээлттэй зар яах вэ?
- «Хэрэглэгчид» хэсгийн artboard, endpoint байхгүй. Цэсэнд идэвхгүй харуулна.
- Татгалзсан байгууллага дахин хүсэлт гаргах, админ татгалзсан шийдвэрээ буцаах дүрэм тодорхойгүй. Mock `status: pending` болгохыг зөвшөөрнө.
