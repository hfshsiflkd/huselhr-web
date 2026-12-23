# Backend-д өгөх баримт

Frontend бэлэн: 68 дэлгэц mock өгөгдлөөр ажиллаж байна. Энэ баримт backend хөгжүүлэгчид юу хийх, юуг эхлээд тохирохыг хэлнэ.
Бүлэг бүрийг live болгох дараалал: [GO-LIVE.md](GO-LIVE.md).

| Юу | Хаана |
| --- | --- |
| Гэрээ (нэг эх сурвалж) | [`contracts/openapi.yaml`](../contracts/openapi.yaml), OpenAPI 3.1, 77 үйлдэл |
| Унших хэлбэр | [`docs/api.html`](api.html), жишээ бүр mock-оос |
| Mock сервер | `npm run api:prism` → `http://localhost:4010` |
| Гэрээг биелүүлж байгааг шалгах | `npm run api:smoke -- --base=<URL> --groups=jobs` |
| Frontend-ийн шийдвэрүүд | [`docs/DECISIONS.md`](DECISIONS.md) |

**Эхлээд** «Нээлттэй асуулт»-ыг хамт ярилцана. Гэрээ v0 тул санал солигдож болно: өөрчлөлт бүр `openapi.yaml`-д PR-аар орж,
дараа нь хоёр тал код бичнэ. 27 endpoint «санал» төлөвтэй (artboard-аас гаргасан, админых бүгд): нэр, хэлбэрийг нь баталгаажуулна.

## Хэрхэн холбогдох

```
Browser ──► frontend домэйн /api/v1/*  (BFF) ──► API_BASE_URL (backend)
Server Component ───────────────────────────────► API_BASE_URL (backend)
```

- Browser backend руу хэзээ ч шууд хандахгүй. **CORS хэрэггүй.**
- BFF нь method, query, body, `Cookie`-г дамжуулж, статус, body, `Set-Cookie`-г буцаана. `Domain`-ийг `Set-Cookie`-оос хасна,
  ингэснээр cookie frontend домэйнд хадгалагдана.
- Доорх хүснэгтэд «нийтийн» гэсэн endpoint руу cookie дамжуулахгүй: хариу нь хэрэглэгчээс хамаарахгүй, кэшлэгдэнэ. «Зочин ч болно»
  гэсэнд (жишээ нь `GET /jobs/{id}`) cookie байвал дамжина. Нэвтэрсэн бол `viewer`-ийг, зарын эзэнд нийтлэгдээгүй зарыг ч буцаана.
- BFF `x-forwarded-host`, `x-forwarded-proto` нэмнэ. Browser-ийн `x-forwarded-for` мөн дамжина. Server Component-ийн хүсэлтэд
  эдгээр байхгүй.
- Хариу 10 секундээс удвал BFF 504 `UPSTREAM_TIMEOUT`, холбогдохгүй бол 502 `UPSTREAM_UNAVAILABLE` буцаана. Нүүр, самбарын
  тойм 1 секунд хүлээгээд skeleton харуулдаг тул `/jobs`, `/taxonomies`, `/companies/featured`, `/me`, `/me/profile`,
  `/employer/stats`-ийг 300 мс дотор хариулахыг зорино.
- Нийтийн өгөгдлийг frontend 1–5 минут кэшлэнэ (ангилал 1 цаг). Frontend-ээр дамжсан өөрчлөлт кэшийг шууд цэвэрлэнэ.
  Backend өөрөө өөрчилсөн зүйл (30 хоног дууссан зар) хамгийн ихдээ 5 минут хоцорч харагдана.

## Нийтлэг дүрэм

- Үндсэн хаяг `/api/v1` (BFF). Backend талд `API_BASE_URL`-ээр бүтэн хаяг өгнө, жишээ `https://api.[ДОМЭЙН]/v1`.
- JSON, UTF-8. Талбар camelCase. Утга байхгүй бол `null` (гэрээнд `required` талбарыг орхихгүй).
- Огноо, цаг ISO 8601, цагийн бүстэй: `2026-12-16T09:00:00+08:00`. Зөвхөн өдөр: `2026-12-16`.
- Мөнгө бүхэл тоо, төгрөг: `2500000`. Бутархай, тэмдэгтгүй.
- Жагсаалт `Page<T>`: `{ items, total, page, pageSize }`. Query `page` (1-ээс), `pageSize` (1–50, анхдагч 8), `sort`.
  Олон утгатай шүүлтүүр давтагдана: `?location=a&location=b`.
- Ангилал `{ id, label }`. Id тогтмол, шошго монголоор. Frontend шошго зохиохгүй.
- Алдаа бүр `{ code, message, fields? }`:

```json
{
  "code": "VALIDATION_FAILED",
  "message": "Маягтад алдаа байна. Тэмдэглэсэн талбаруудыг засна уу.",
  "fields": { "reason": "Шалтгаанаа сонгоно уу." }
}
```

`message`, `fields`-ийн текст **монголоор**: хэрэглэгчид шууд харагдана («юу болсон + яах»). `fields`-ийн түлхүүр нь хүсэлтийн
талбарын нэр. Кодын жагсаалт: `src/lib/api/errors.ts`.

| Статус | Код | Хэзээ |
| --- | --- | --- |
| 400 | `VALIDATION_FAILED` | Талбар, query буруу |
| 401 | `UNAUTHORIZED` | Session байхгүй, дууссан. Frontend дахин нэвтрэх цонх нээнэ |
| 403 | `FORBIDDEN` | Эрх хүрэхгүй |
| 404 | `NOT_FOUND` | Байхгүй, эсвэл энэ хэрэглэгчид харуулах ёсгүй |
| 409 | `CONFLICT` | Төлөв зөрсөн (давхар өргөдөл, аль хэдийн шийдсэн) |
| 429 | `RATE_LIMITED` | Хэт олон хүсэлт |
| 503 | `MAINTENANCE` | Засвар. `Retry-After`-тай |

Хувийн мэдээлэл (утас, регистр, нэр) query, path-д орохгүй. Ийм учраас админы хайлт `POST /admin/search`. Backend-ийн логт ч бичихгүй.

## Нэвтрэлт

- Session нь cookie: `hr_session`, `HttpOnly; Secure; SameSite=Lax; Path=/`. `Path=/v1` гэвэл frontend дээр ажиллахгүй.
  Cookie-ийн нэрийг солих бол `src/config/auth.ts`-д нэг газар солино. Frontend токен хадгалахгүй, `Authorization` толгой илгээхгүй.
- `POST /auth/otp/verify` амжилттай бол `Set-Cookie`, `POST /auth/logout` болон бүртгэл устгахад cookie-г арилгана.
- Session-ий хугацаа 7 хоног гэж санал болгож байна (Б1).
- Зочны `GET /me`-д BFF өөрөө 204 буцаадаг. Backend cookie-тэй хүсэлтэд 200 эсвэл 401 өгнө.
- Эрх 3: `seeker`, `employer`, `admin`. Backend бүх endpoint дээр эрхийг өөрөө шалгана. Frontend-ийн шалгалт зөвхөн хэрэглэгчид тусална.

| OTP | Утга (`src/config/auth.ts`) |
| --- | --- |
| Кодын урт | 6 орон |
| Хүчинтэй хугацаа | 5 минут |
| Буруу оролдлого | 5, дараа нь 15 минут түгжинэ |
| Дахин илгээх | 60 секундын дараа |

Тоолуур, үлдсэн оролдлогыг frontend API-ийн хариунаас (`expiresIn`, `resendIn`, `attemptsLeft`, `lockedUntil`) авна. Ажил олгогч
регистрээр нэвтрэхэд код байгууллагын бүртгэлтэй утсанд очно, `maskedPhone` дэлгэцэд харагдана (`99•• ••33`).

### CSRF (D-020)

BFF бичих хүсэлт бүрийн `Origin`, `Sec-Fetch-Site`-ийг шалгаж, өөр домэйноос ирснийг 403 болгоно. `SameSite=Lax`-тай хамт хангалттай
тул CSRF токен гэрээнд байхгүй, backend нэмэх шаардлагагүй. Энэ хамгаалалт зөвхөн BFF-ээр дамжсан хүсэлтэд хамаарна: backend
интернэтэд нээлттэй бол Б4-ийг үзнэ үү.

## Endpoint-ууд

«v0»: `design/API-ENDPOINTS.md`-д байсан. «санал»: artboard-аас гаргасан, батлуулна. Fixture: `src/mocks/fixtures/<нэр>.json`.
Асуултын дугаар доорх «Нээлттэй асуулт»-ынх. Хүсэлт, хариуны бүтэн хэлбэр: [`docs/api.html`](api.html).

### `taxonomies`: Ангилал

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /taxonomies` | Бүх шүүлтүүр, маягт | `taxonomies` | v0, нийтийн | — |

### `jobs`: Ажлын зар (нийтийн)

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /jobs` | Pub-Home, Pub-Home-Empty, Dlg-Filters | `jobs` | v0, нийтийн | А1, А2 |
| `GET /jobs/{id}` | Pub-Job, Pub-Job-Closed, State-Job-Pending | `jobs` | v0, зочин ч болно | А3 |
| `GET /jobs/{id}/similar` | Pub-Job | `jobs` | v0, нийтийн | — |
| `POST /jobs/{id}/reports` | Dlg-Report | `reports` | v0, зочин ч болно | — |

### `companies`: Байгууллага (нийтийн)

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /companies/featured` | Pub-Home | `companies` | v0, нийтийн | А4 |
| `GET /companies/{slug}` | Pub-Company | `companies` | v0, нийтийн | — |

### `auth`: Нэг удаагийн кодоор нэвтрэх

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `POST /auth/otp/request` | Dlg-Login, Dlg-Login-Emp | `users`, `companies` | v0, нийтийн | Б2 |
| `POST /auth/otp/verify` | Dlg-Otp-Sent, Dlg-Otp-Wrong, Dlg-Otp-Expired, Dlg-Otp-Locked | `users` | v0, нийтийн | Б1, Б2 |
| `POST /auth/logout` | Хэрэглэгчийн цэс | `users` | v0, зочин ч болно | — |
| `GET /me` | Толгой, самбарын цэс, Dlg-Session | `users` | v0 | Б1 |

### `profile`: Горилогчийн анкет

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /me/profile` | Seeker-Overview, Seeker-Anket, Dlg-Apply | `profiles` | v0 | — |
| `PUT /me/profile` | Dlg-Register, Dlg-Quick | `profiles` | v0 | — |
| `PATCH /me/profile` | Seeker-Anket | `profiles` | санал | — |
| `DELETE /me/profile` | Seeker-Settings | `profiles` | v0 | Б3 |
| `POST /me/profile/deletion-code` | Seeker-Settings | `profiles` | санал | Б3 |
| `PATCH /me/profile/status` | Seeker-Settings, Seeker-Overview | `profiles` | v0 | — |
| `POST /me/profile/cv` | Seeker-Anket, Dlg-Apply | `profiles` | санал | В1 |
| `DELETE /me/profile/cv` | Seeker-Anket | `profiles` | санал | В1 |
| `GET /me/matches` | Seeker-Match, Seeker-Overview | `jobs` | санал | А5 |

### `applications`: Горилогчийн өргөдөл

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `POST /jobs/{id}/applications` | Dlg-Apply, Dlg-Apply-Done | `applications` | v0 | — |
| `GET /me/applications` | Seeker-Apps, Seeker-Overview | `applications` | v0 | — |
| `DELETE /me/applications/{id}` | Дэлгэц байхгүй (`x-unused`) | `applications` | v0 | Г1 |

### `saved`: Хадгалсан зар, дагасан байгууллага

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /me/saved` | Seeker-Saved, зарын карт | `saved` | v0 | — |
| `PUT /me/saved/{jobId}` | Зарын карт, Pub-Job | `saved` | v0 | — |
| `DELETE /me/saved/{jobId}` | Зарын карт, Seeker-Saved | `saved` | v0 | — |
| `GET /me/follows` | Seeker-Saved, Pub-Company | `saved` | v0 | — |
| `PUT /me/follows/{companyId}` | Pub-Company, Pub-Home | `saved` | v0 | — |
| `DELETE /me/follows/{companyId}` | Pub-Company, Seeker-Saved | `saved` | v0 | — |

### `alerts`: Зарын мэдэгдэл, мэдэгдэл

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /me/alerts` | Seeker-Alerts | `alerts` | v0 | Е1 |
| `POST /me/alerts` | Dlg-Alert, Seeker-Alerts | `alerts` | v0 | Е1 |
| `PATCH /me/alerts/{id}` | Seeker-Alerts | `alerts` | санал | Е1 |
| `DELETE /me/alerts/{id}` | Seeker-Alerts | `alerts` | v0 | — |
| `GET /me/notifications` | Толгойн хонх, Emp-Home | `notifications` | v0 | Е1, Е2 |
| `POST /me/notifications/read` | Толгойн хонх, Emp-Home | `notifications` | v0 | — |

### `offers`: Горилогчид ирсэн санал

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /me/offers` | Seeker-Offers, Seeker-Overview | `offers` | v0 | — |
| `POST /me/offers/{id}/accept` | Seeker-Offers | `offers` | v0 | — |
| `POST /me/offers/{id}/propose` | Seeker-Offers | `offers` | санал | Г2 |
| `POST /me/offers/{id}/decline` | Seeker-Offers, Dlg-Confirm | `offers` | v0 | — |

### `employer`: Ажил олгогчийн байгууллага

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `POST /employers` | Pub-Employers | `companies` | v0, нийтийн | Г6 |
| `GET /employer/org` | Emp-Org, Emp-Home, Emp-HomeUnverified | `companies` | v0 | — |
| `PUT /employer/org` | Emp-Org | `companies` | v0 | — |
| `POST /employer/org/logo` | Emp-Org | `companies` | санал | В2 |
| `GET /employer/org/contract` | Emp-Contract | `companies` | санал | В3 |

### `employerJobs`: Ажил олгогчийн зарууд

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /employer/jobs` | Emp-Ads, Dlg-Cand (санал илгээх) | `jobs`, `job-drafts` | v0 | — |
| `POST /employer/jobs` | Emp-Post, Emp-PostDone | `jobs`, `job-drafts` | v0 | Г3 |
| `GET /employer/jobs/{id}` | Emp-Post (засах), State-Job-Pending | `jobs`, `job-drafts` | v0 | — |
| `PUT /employer/jobs/{id}` | Emp-Post (засах) | `jobs`, `job-drafts` | v0 | Г3, Г4 |
| `DELETE /employer/jobs/{id}` | Emp-Ads | `job-drafts` | санал | Г3 |
| `PATCH /employer/jobs/{id}/status` | Emp-Ads, Emp-Home | `jobs` | v0 | А3 |

### `employerApplications`: Ажил олгогчид ирсэн өргөдөл

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /employer/applications` | Emp-Apps | `applications` | v0 | А5, Г1 |
| `GET /employer/applications/export` | Emp-Apps | `applications` | санал | В4 |
| `PATCH /employer/applications/{id}` | Emp-Apps, Dlg-Cand | `applications` | v0 | Г2 |

### `candidates`: Горилогчийн сан

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /employer/candidates` | Emp-Pool | `candidates` | v0 | А5 |
| `GET /employer/candidates/{id}` | Dlg-Cand | `candidates` | v0 | — |
| `GET /employer/candidates/{id}/cv` | Dlg-Cand | `candidates` | санал | В1 |
| `POST /employer/candidates/{id}/offers` | Dlg-Cand (санал илгээх) | `offers` | v0 | Г2 |

### `misc`: Статистик, мессеж, хүсэлт

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /employer/stats` | Emp-Stats, Emp-Home | `employer-stats` | v0 | — |
| `GET /employer/messages` | Emp-Msgs | `messages` | v0 | Е3 |
| `POST /employer/messages` | Emp-Msgs | `messages` | v0 | Е3 |
| `POST /employer/messages/read` | Emp-Msgs | `messages` | санал | — |
| `POST /special-requests` | Pub-Special, Pub-Special-Sent | `special-requests` | v0 | — |
| `POST /feedback` | Dlg-Help, Dlg-Help-Sent | Санах ойд л | v0, зочин ч болно | — |

### `admin`: Зуучлалын ажилтан

| Endpoint | Дэлгэц | Mock fixture | Төлөв | Асуулт |
| --- | --- | --- | --- | --- |
| `GET /admin/queue` | Admin-Home, Admin-Orgs, Admin-Ads, Admin-Reports, Admin-Special | Бусад fixture-ээс | санал | Д1, Д2 |
| `POST /admin/search` | Админы толгойн хайлт | Бусад fixture-ээс | санал | — |
| `GET /admin/orgs/{id}` | Admin-Orgs | `companies` | санал | — |
| `PATCH /admin/orgs/{id}` | Admin-Orgs | `companies` | санал | Г6, Д3 |
| `GET /admin/jobs/{id}` | Admin-Ads | `jobs` | санал | — |
| `PATCH /admin/jobs/{id}` | Admin-Ads | `jobs` | санал | Г5, Д3 |
| `GET /admin/reports/{id}` | Admin-Reports | `reports` | санал | — |
| `PATCH /admin/reports/{id}` | Admin-Reports | `reports` | санал | Г5, Е2 |
| `GET /admin/messages` | Admin-Msgs | `messages` | санал | Е3 |
| `GET /admin/messages/{id}` | Admin-Msgs | `messages` | санал | — |
| `PATCH /admin/messages/{id}` | Admin-Msgs | `messages` | санал | — |
| `POST /admin/messages/{id}/replies` | Admin-Msgs | `messages` | санал | Е2 |
| `GET /admin/special-requests/{id}` | Admin-Special | `special-requests` | санал | — |
| `PATCH /admin/special-requests/{id}` | Admin-Special | `special-requests` | санал | — |

## Нээлттэй асуулт

Хариу бүрийг `openapi.yaml` эсвэл `docs/DECISIONS.md`-д тэмдэглэнэ. «Одоо» гэдэг нь mock-ийн зан төлөв, өөр шийдвэл солино.

### А. Зар, хайлт

- **А1. Өдрийн цалин.** `salaryMin/salaryMax` шүүлт, `sort=salary`-д өдрийн цалинг сард яаж хөрвүүлэх вэ? Одоо ×22 (ажлын өдөр).
- **А2. Хайлт, шүүлтүүр.** `facets`-ийн тоог тухайн хэмжээсийн өөрийнх нь шүүлтгүйгээр боддог. `q` нь гарчиг, байгууллага, мэргэжлээр
  хайна. Кирилл, латин галиг, алдаатай бичсэнийг таних уу? `includeNegotiable` анхдагч `true`.
- **А3. Түр зогссон зар.** Одоо нийтэд «Энэ зар түр зогссон» гэж харагдана (200), жагсаалтад орохгүй. 404 болгох уу?
- **А4. Онцлох ажил олгогч.** Дарааллыг хэн, юугаар сонгох вэ? Одоо тогтмол дараалал.
- **А5. Тохирлын оноо.** `matchScore`, «Танд тохирох зар»-ын жин, шинэчлэх мөч? Товч бүртгэлд `null`.

### Б. Нэвтрэлт, аюулгүй байдал

- **Б1. Session-ий хугацаа.** 7 хоног зөв үү? Хэрэглэх бүрт сунгах уу, тогтмол уу? Админд богино байх уу?
- **Б2. OTP-ийн хязгаар.** Нэг IP, нэг дугаарт өдөрт хэдэн код? IP-г `x-forwarded-for`-оос зөвхөн BFF-ээс ирсэн үед итгэнэ. SMS
  үйлчилгээ аль нь вэ? Админд хоёр дахь хүчин зүйл эсвэл IP хязгаар хэрэгтэй.
- **Б3. Бүртгэл устгах.** `DELETE /me/profile` JSON биетэй (`code`). Backend, дамжуулагч DELETE-ийн биеийг дэмжих үү? Үгүй бол
  `POST /me/profile/delete`. Устгасны дараа өргөдөл, лог хэдий хугацаанд хадгалагдах вэ (хуульчтай)?
- **Б4. Backend-ийн хандалт.** Backend зөвхөн frontend-ээс хүсэлт авах уу (хувийн сүлжээ, нууц толгой, IP)? Нууц толгой сонговол BFF-д
  нэмнэ, одоо илгээдэггүй.
- **Б5. Админы эрх.** Нэг `admin` эрх үү, эсвэл хянагч, ахлах гэх мэт түвшинтэй юу? Үйлдэл бүрийн audit log.

### В. Файл

- **В1. CV хадгалалт.** PDF, DOC, DOCX, 5MB. Backend файлыг өөрөө дамжуулах уу, богино хугацаатай signed URL уу? Одоо файлыг шууд
  буцаана (санал болгож байна). Frontend файлыг кодоор татдаг тул өөр домэйн рүү `302` хийвэл CSP, CORS хориглоно. Signed URL
  сонговол хариуг `{ url }` болгож гэрээг өөрчилнө. Вирус шалгах уу?
  **Хэмжээ:** Vercel Functions 4.5MB-аас том хүсэлтийг BFF-д хүрэхээс өмнө 413-аар буцаадаг тул 4.5–5MB CV одоогийн замаар
  явахгүй. Сонголт: signed URL-аар хадгалалт руу шууд илгээх; Vercel-ийн том хүсэлтийн горим (Pro, 4GB санах ой, beta); хязгаарыг
  4MB болгох (`src/config/uploads.ts`).
- **В2. Лого.** PNG, JPG, SVG, 2MB. SVG доторх скриптийг backend цэвэрлэнэ. Frontend зөвхөн `<img>`-ээр харуулна. Логог өөр домэйноос
  өгвөл CSP-ийн `img-src`-д тэр домэйныг нэмнэ.
- **В3. Гэрээний PDF.** Байгууллага бүрд зөвшөөрсөн хувилбар, огноо, хүний нэртэй PDF үү, бүгдэд ижил файл уу?
- **В4. CSV.** Нэр, утас орно. Татсан бүрийг audit log-д бичих үү? UTF-8 BOM-той, `=`, `+`, `-`, `@`-ээр эхэлсэн нүдийн өмнө `'`.

### Г. Урсгал

- **Г1. Өргөдөл.** Горилогч татан авах дэлгэц байхгүй (`x-unused`). Endpoint-ыг хийх үү? Нэг өргөдлийн дэлгэрэнгүй
  (`GET /employer/applications/{id}`) тусад нь хэрэгтэй юу?
- **Г2. Ярилцлагын цаг.** Горилогч өөр цаг санал болговол (`candidateSlot`) ажил олгогч яаж батлах вэ? `respondBy` сунгагдах уу?
- **Г3. Ноорог зар.** Тусдаа хүснэгт үү, `status: draft` уу? Гэрээнд ялгаа гарахгүй. Emp-Post маягтад байхгүй талбаруудыг (туршлага,
  үйлчлэх бүс, урамшуулал) хэн бөглөх вэ?
- **Г4. Нийтлэгдсэн зарыг засах.** Одоо `pending` болж нийтээс түр алга болно. Хуучин хувилбарыг үлдээх үү?
- **Г5. Байгууллагыг түр хаах.** Тусдаа `suspended` төлөв хэрэгтэй юу? Бусад нээлттэй зар нь хаагдах уу? Дахин илгээх боломжгүй болгосон
  зарын шалтгааныг ажил олгогчид яаж мэдэгдэх вэ?
- **Г6. Татгалзсан байгууллага.** Дахин хүсэлт гаргах, админ шийдвэрээ буцаах дүрэм. Одоо админ `pending` болгож чадна.

### Д. Админ

- **Д1. Хуваарилалт.** «Надад оноосон» ажлыг хэн, хэзээ оноох вэ? Оноох үйлдэл artboard-д байхгүй. Одоо шийдсэн хүнд оногдоно.
- **Д2. Хугацаа.** Байгууллага 1 ажлын өдөр, зар 4 цаг, мэдээлэл 2 цаг. Амралтын өдөр, шөнийг тоолох уу? Одоо шууд цагаар.
- **Д3. Зэрэг ажиллах.** Хоёр ажилтан нэг ажлыг зэрэг шийдвэл хоёр дахьд 409.

### Е. Мэдэгдэл, мессеж

- **Е1. Мэдэгдлийн суваг.** Зарын мэдэгдэл SMS, имэйлээр (`sms`, `email`), `instant`, `daily`, `weekly` давтамжтай. Хэдэн цагт илгээх,
  SMS-ийн зардлын хязгаар? Өргөдөл, санал, шийдвэрийн мэдэгдэл зөвхөн сайтын хонхонд уу, SMS-ээр ч уу?
- **Е2. Хариу хүргэх.** Мэдээлсэн хүн, мессежийн нөгөө талд хариуг аль сувгаар илгээх вэ?
- **Е3. Realtime.** Frontend мессежийг 30 секунд тутам асууна. WebSocket эсвэл SSE өгөх үү? Эхний хувилбарт polling хангалттай.

## Ажиллах дараалал

Бүлгүүдийг энэ дарааллаар хийж, бүлэг бүрийг `api:smoke`-оор шалгана:

1. `taxonomies`, `jobs`, `companies`: нэвтрэлтгүй, хамгийн олон хүн үзэх хэсэг.
2. `auth`, `profile`, `applications`, `saved`, `alerts`, `offers`: ажил горилогч.
3. `employer`, `employerJobs`, `employerApplications`, `candidates`, `misc`: ажил олгогч.
4. `admin`: зуучлалын ажилтан.

`auth` ба session шаардах бүлгийг хольж болохгүй: mock зөвхөн өөрийн session-ийг, backend зөвхөн өөрийнхөө session-ийг таньдаг.
Тиймээс 2–4-ийн бүх бүлгийг `auth`-тай нэг дор шилжүүлнэ. Нэг хэсгийг нь mock үлдээвэл түүний дэлгэц 401 өгнө. Харин 1-р алхам
дангаараа болно: тэр үед `GET /jobs/{id}`-д mock-ийн cookie ирж болох тул танихгүй session-ийг зочин гэж үзнэ (401 биш).

Дараалал, шалгалт, буцаах арга: [GO-LIVE.md](GO-LIVE.md).
