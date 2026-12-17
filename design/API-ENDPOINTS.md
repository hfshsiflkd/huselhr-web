# API гэрээний ноорог (v0) ба frontend-ийн холболтын загвар

`contracts/openapi.yaml` (OpenAPI 3.1) нь frontend, backend хоёрын нэг эх сурвалж. Энэ файлаас v0-ийг гаргаж, backend хөгжүүлэгчтэй тохирно. Өөрчлөлт бүр эхлээд openapi.yaml-д PR-аар орно.

## Нийтлэг дүрэм

- Үндсэн хаяг `/v1`, JSON, талбарын нэр camelCase.
- Огноо ISO 8601 (`2026-12-16T09:00:00+08:00`). Мөнгө бүхэл тоо төгрөгөөр (`2500000`).
- Жагсаалт: `{ items, total, page, pageSize }`; query: `page`, `pageSize`, `sort`.
- Алдаа: `{ code, message, fields? }`. `fields` нь маягтын талбар бүрийн алдааг монголоор өгнө.
- Ангилал (байршил, түвшин…) `id` + `label`. Frontend id-аар шүүнэ.
- Цалин: `{ min?: number, max?: number, negotiable: boolean, period: "month" | "day" | "hour" }` → 4 хувилбар.
- Нэвтрэлт: session нь httpOnly, Secure, SameSite=Lax cookie. Frontend токен хадгалахгүй.

## Endpoint-ууд

| Бүлэг | Endpoint | Хэрэглэх газар |
| --- | --- | --- |
| taxonomies | GET /taxonomies | Шүүлтүүр, маягтын сонголт |
| jobs | GET /jobs, GET /jobs/{id}, GET /jobs/{id}/similar, POST /jobs/{id}/reports | Нүүр, дэлгэрэнгүй, мэдээлэх |
| companies | GET /companies/featured, GET /companies/{slug} | Нүүр, байгууллагын хуудас |
| auth | POST /auth/otp/request, POST /auth/otp/verify, POST /auth/logout, GET /me | Нэвтрэх цонх, толгой |
| profile | GET /me/profile, PUT /me/profile, PATCH /me/profile/status, DELETE /me/profile | Миний анкет, тохиргоо |
| applications | POST /jobs/{id}/applications, GET /me/applications, DELETE /me/applications/{id} | Анкет илгээх, илгээсэн өргөдөл |
| saved | GET/PUT/DELETE /me/saved/{jobId}, GET/PUT/DELETE /me/follows/{companyId} | Хадгалсан, дагасан |
| alerts | GET/POST/DELETE /me/alerts, GET /me/notifications, POST /me/notifications/read | Зарын мэдэгдэл, хонх |
| offers | GET /me/offers, POST /me/offers/{id}/accept, POST /me/offers/{id}/decline | Ирсэн санал |
| employer | POST /employers, GET/PUT /employer/org | Байгууллага бүртгүүлэх, мэдээлэл |
| employerJobs | GET/POST /employer/jobs, PUT /employer/jobs/{id}, PATCH /employer/jobs/{id}/status | Зар оруулах, засах, түр зогсоох, хаах |
| employerApplications | GET /employer/applications, PATCH /employer/applications/{id} | Ирсэн өргөдөл, төлөв |
| candidates | GET /employer/candidates, GET /employer/candidates/{id}, POST /employer/candidates/{id}/offers | Горилогчийн сан, санал илгээх |
| misc | GET /employer/stats, GET/POST /employer/messages, POST /special-requests, POST /feedback | Статистик, мессеж, тусгай үйлчилгээ, тусламж |
| admin | GET /admin/queue, GET/PATCH /admin/orgs/{id}, GET/PATCH /admin/jobs/{id}, GET/PATCH /admin/reports/{id}, GET /admin/messages, GET/PATCH /admin/special-requests/{id} | Админ (artboard-аас гаргасан санал, backend-тэй тохирно) |

## Frontend-ийн холболтын загвар (backend-д бэлэн)

```
Browser ──► Next.js /api/v1/*  (Route Handlers = BFF, ижил домэйн)
                 │
                 ├─ бүлэг API_LIVE_ENDPOINTS-д байвал ─► API_BASE_URL (жинхэнэ backend), cookie дамжуулна
                 └─ үгүй бол ──────────────────────────► in-process mock (fixtures JSON, openapi-ийн хэлбэрээр)

Server Components ──► lib/api/server  (ижил adapter-ыг шууд дуудна, HTTP-гүй)
```

- Компонент зөвхөн `lib/api`-ийн төрөлжсөн функцийг дуудна. Төрөл `openapi.yaml`-аас үүснэ (openapi-typescript).
- Backend endpoint бэлэн болох бүрт бүлгийг `API_LIVE_ENDPOINTS`-д нэмнэ. Бүгдийг нэг дор солих шаардлагагүй.
- Browser үргэлж ижил домэйн руу хандана: CORS хэрэггүй, session cookie frontend домэйн дээр.
- Production build mock бүлэгтэй бол алдаа өгч зогсоно.

## Орчны хувьсагчид

| Хувьсагч | Жишээ | Тайлбар |
| --- | --- | --- |
| NEXT_PUBLIC_ENV | development, preview, staging, production | Орчин |
| API_BASE_URL | https://api.[ДОМЭЙН]/v1 | Backend хаяг (зөвхөн сервер тал) |
| API_LIVE_ENDPOINTS | jobs,taxonomies | Backend-ээс авах бүлгүүд; хоосон = бүгд mock |
| NEXT_PUBLIC_SITE_URL | https://[ДОМЭЙН] | Canonical, sitemap, хуваалцах холбоос |
