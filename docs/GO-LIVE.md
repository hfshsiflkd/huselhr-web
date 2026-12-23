# Live руу шилжих заавар

Хоёр зүйлийг тайлбарлана: backend-ийн бүлгийг mock-оос live болгох, сайтыг нийтэд нээх. Backend-ийн хийх ажил:
[BACKEND-HANDOFF.md](BACKEND-HANDOFF.md).

Vercel-ийн тохиргоог (орчны хувьсагч, домэйн, Deployment Protection) төслийн эзэн өөрөө өөрчилнө. Орчны хувьсагч солигдсоны дараа
шинэ deploy хийж байж хүчинтэй болно.

## 1. Бүлгийг live болгох

| Алхам | Бүлэг | Яагаад хамт |
| --- | --- | --- |
| 1 | `taxonomies`, `jobs`, `companies` | Нэвтрэлт шаардахгүй |
| 2 | `auth` ба бусад бүх бүлэг (`*`) | Session нэг. `auth` live үед mock үлдсэн бүлэг 401 буцаана |

Алхам бүрт:

1. **Smoke.** Backend-ийн staging хаяг дээр:

   ```bash
   npm run api:smoke -- --base=https://<staging-backend>/v1 --groups=taxonomies,jobs,companies
   ```

   `✗` гарвал зогсоно: `openapi.yaml` эсвэл backend-ийн аль нь буруу болохыг тохирч засна. Session шаардах бүлэгт туршилтын гурван
   хэрэглэгчийн cookie-г `API_SMOKE_SEEKER_COOKIE`, `API_SMOKE_EMPLOYER_COOKIE`, `API_SMOKE_ADMIN_COOKIE`-ээр өгнө
   (`hr_session=…`). Cookie-г командын мөр, файл, Git-д бичихгүй. Cookie өгөхгүй бол зөвхөн 401-ийг шалгана.

   Бичих endpoint-ийг `--write`-аар шалгана. **Өгөгдөл өөрчлөгдөнө**: зөвхөн туршилтын орчинд. SMS илгээх, бүртгэл устгах
   үйлдлийг `--write` ч дуудахгүй, гараар шалгана.
2. **Staging.** Vercel → Settings → Environment Variables (Preview): `API_BASE_URL=https://<staging-backend>/v1`,
   `API_LIVE_ENDPOINTS=taxonomies,jobs,companies` (2-р алхамд `*`). Дахин deploy хийнэ.
3. **Шалгалт.** Хөтчийн Network-д `/api/v1/*` хариуны `x-hr-source: live`. Гол урсгалыг гараар: хайх → зар → нэвтрэх →
   анкет илгээх; зар оруулах → админ батлах → нийтэд гарах. Vercel log-д 502, 504 байхгүй.
4. **E2E.** `npm run e2e:build`, дараа нь `E2E_LIVE=1 npm run e2e`. Энэ нь бүх бүлгийг live болгож, хүсэлт, хариу бүрийг Prism-ээр
   гэрээтэй тулгана (доорх тайлбар). CI дээр PR бүрт ажиллана.
5. **Production.** 2-р хэсгийн жагсаалт дууссаны дараа ижил хоёр хувьсагчийг Production-д. `NEXT_PUBLIC_ENV=production` үед бүх
   бүлэг live биш бол build зогсоно.

### Буцаах

- **Staging:** бүлгийг `API_LIVE_ENDPOINTS`-оос хасаад дахин deploy хийнэ. Тэр бүлэг mock руу буцна.
- **Production:** mock ажиллахгүй. Vercel → Deployments → өмнөх deployment → «Instant Rollback». Backend бүхэлдээ унасан бол
  `MAINTENANCE_MODE=1` тавьж deploy хийнэ: Sys-Maintenance, HTTP 503. Цагийг `MAINTENANCE_WINDOW`-оор өгнө (`.env.example`).

### E2E live горим юуг батлах вэ

```
Хөтөч ─► frontend (API_LIVE_ENDPOINTS=*) ─► Prism proxy (openapi.yaml, --errors) ─► хоёр дахь сервер (mock, төлөвтэй)
```

Backend байхгүй ч live горимын бүх код зам (proxy, cookie, файл, кэш, алдаа) ажиллана. Prism гэрээнээс зөрсөн хүсэлт, хариуг алдаа
болгодог. Prism-ийн энгийн mock сервер төлөв хадгалдаггүй (хадгалсан зар дараагийн хүсэлтэд харагдахгүй) тул урсгалын тестэд
тохирохгүй. Жинхэнэ backend-ийн өгөгдөл, гүйцэтгэлийг энэ тест батлахгүй: түүнд 1–3-р алхам хэрэгтэй.

## 2. Нийтэд нээхийн өмнөх жагсаалт

### Агуулга (Холбоо, зуучлалын баг)

- [ ] Орлуулагч бүр бодит утгатай: `npm run check:placeholders` жагсаалтыг гаргана. Үүсгэсэн он, имэйл, утас, Facebook, хаяг, Холбооны
      сайтын хаяг `src/config/site.ts`, `src/config/legal.ts`-д. Production build орлуулагчтай бол зогсоно.
- [ ] Үнэгүй хугацаа: «Нээлтийн хугацаанд үйлчилгээ үнэгүй. Төлбөртэй болох тухай 1 сарын өмнө мэдэгдэнэ» гэсэн амлалтыг батална.
- [ ] Мессежийн бэлэн хариу, мэдээлэл өгсөн хүнд илгээх хариуны текстийг зуучлалын баг хянана (D-015).
- [ ] Маягтын жишээ текст (`inputExamples`) ойлгомжтой болсон.

### Хууль (хуульч)

- [ ] Гурван гэрээ, нууцлалын бодлогын текстийг хянаж, хувилбар, хүчинтэй огноог өгсөн. Дараа нь `legalDraftNotice = null`.
- [ ] Хувийн мэдээлэл хадгалах, устгах хугацаа, SMS илгээх зөвшөөрөл, ажил олгогчид анкет харуулах зөвшөөрлийн үг хэллэг.
- [ ] Күүкины мэдэгдэл хангалттай эсэх. Аналитик нэмбэл зөвшөөрөл авах хэлбэр болгоно.

### Backend

- [ ] Бүх бүлэг live, `api:smoke` ногоон (`--write` staging дээр).
- [ ] [BACKEND-HANDOFF.md](BACKEND-HANDOFF.md)-ийн нээлттэй асуулт бүр хариулттай.
- [ ] OTP-ийн хязгаар, SMS-ийн зардлын дээд хэмжээ, админы хоёр дахь хүчин зүйл.
- [ ] Нөөц хуулбар, сэргээх туршилт, audit log.

### Vercel, домэйн (төслийн эзэн)

- [ ] **Vercel Pro.** Hobby багц арилжааны хэрэглээнд зөвшөөрөгдөхгүй.
- [ ] Домэйн холбосон, SSL ажиллаж байна. `NEXT_PUBLIC_SITE_URL=https://<домэйн>` (canonical, sitemap, OG).
- [ ] `NEXT_PUBLIC_ENV=production` зөвхөн Production орчинд. Ингэснээр noindex арилж, `robots.txt`, sitemap нээгдэнэ.
      Preview, staging noindex хэвээр.
- [ ] Production-ийн Deployment Protection-ийг яах шийдвэр. Preview хамгаалалттай хэвээр байхыг санал болгож байна.
- [ ] HSTS-д `includeSubDomains`, `preload` нэмэх эсэх: бүх дэд домэйн HTTPS болсны дараа (буцаахад удаан).

### Ажиглалт

- [ ] Алдааны мониторинг. Одоо холбоогүй. Сонгосон үйлчилгээнд утас, регистр, имэйл, анкетын агуулга, хүсэлтийн биеийг илгээхгүй
      тохируулна. Гадны домэйн бол CSP-ийн `connect-src`-д нэмнэ (`src/lib/security/headers.ts`).
- [ ] Аналитик. Одоо байхгүй. Хувийн мэдээлэл, `q` хайлтын үгийг илгээхгүй. Күүки ашигладаг бол зөвшөөрлийн дараа л ачаална.
- [ ] Сайт унасныг мэдэгдэх шалгалт (`/robots.txt` ба `/api/v1/taxonomies`).

### Эцсийн шалгалт

- [ ] CI ногоон, production build амжилттай, `/dev/*` хуудас 404.
- [ ] Бодит утсан дээр (Android Chrome, iPhone Safari): нэвтрэх, анкет илгээх, зар оруулах.
- [ ] Google Search Console: sitemap илгээж, зарын structured data алдаагүй.
- [ ] Буцаах алхмыг нэг удаа туршсан.
