# Эцсийн тайлан — 2026.12.23

68 дэлгэц бүгд ажиллаж байна. Backend байхгүй тул өгөгдөл mock. Сайт staging-д, `noindex`. Production build mock өгөгдөл эсвэл
бодит утгагүй орлуулагчтай бол зогсдог тул одоогийн байдлаар нийтэд гаргах боломжгүй, энэ нь зориуд.

## Үе шатууд

| Үе шат | PR |
| --- | --- |
| 1. Дизайн систем, layout | [#2](https://github.com/hfshsiflkd/huselhr-web/pull/2), [#3](https://github.com/hfshsiflkd/huselhr-web/pull/3) |
| 2. API гэрээ, mock | [#5](https://github.com/hfshsiflkd/huselhr-web/pull/5), [#6](https://github.com/hfshsiflkd/huselhr-web/pull/6) |
| 3. Нийтийн хуудсууд | [#7](https://github.com/hfshsiflkd/huselhr-web/pull/7), [#8](https://github.com/hfshsiflkd/huselhr-web/pull/8) |
| 4. Нэвтрэлт, цонхнууд | [#10](https://github.com/hfshsiflkd/huselhr-web/pull/10), [#11](https://github.com/hfshsiflkd/huselhr-web/pull/11), [#12](https://github.com/hfshsiflkd/huselhr-web/pull/12) |
| 5. Ажил горилогч | [#13](https://github.com/hfshsiflkd/huselhr-web/pull/13), [#15](https://github.com/hfshsiflkd/huselhr-web/pull/15) ([тайлан](P5.md)) |
| 6. Ажил олгогч | [#16](https://github.com/hfshsiflkd/huselhr-web/pull/16), [#17](https://github.com/hfshsiflkd/huselhr-web/pull/17), [#18](https://github.com/hfshsiflkd/huselhr-web/pull/18) ([тайлан](P6.md)) |
| 7. Админ | [#19](https://github.com/hfshsiflkd/huselhr-web/pull/19), [#20](https://github.com/hfshsiflkd/huselhr-web/pull/20) ([тайлан](P7.md)) |
| 8. Чанар, CI | [#21](https://github.com/hfshsiflkd/huselhr-web/pull/21), [#22](https://github.com/hfshsiflkd/huselhr-web/pull/22) ([тайлан](P8.md)) |
| 9. Backend-д бэлтгэх | [#23](https://github.com/hfshsiflkd/huselhr-web/pull/23), [#24](https://github.com/hfshsiflkd/huselhr-web/pull/24) ([тайлан](P9.md)) |

## Дэлгэцүүд (68)

✅: artboard байгаа өргөн бүрт харьцуулсан, ажиллаж байна. Мэдэгдэж буй зөрүү үе шат бүрийн тайлан, `docs/DECISIONS.md`-д.

| # | Дэлгэц | Route / хэрэглээ | Үе шат | Өргөн | Төлөв |
| ---: | --- | --- | :---: | --- | :---: |
| 1 | Sys-404 | `not-found.tsx` | 1 | 1440 · 390 | ✅ |
| 2 | Sys-500 | `error.tsx / global-error.tsx` | 1 | 1440 · 390 | ✅ |
| 3 | Gateway | `/gateway` | 3 | 1440 · 390 | ✅ |
| 4 | Pub-Home | `/` | 3 | 1440 · 834 · 390 | ✅ |
| 5 | Pub-Home-Empty | `/ (шүүлтэд илэрц 0)` | 3 | 1440 · 390 | ✅ |
| 6 | Pub-Job | `/jobs/[id]-[slug]` | 3 | 1440 · 834 · 390 | ✅ |
| 7 | Pub-Job-Closed | `/jobs/[id]-[slug] (status=closed)` | 3 | 1440 · 390 | ✅ |
| 8 | Pub-Job-Cookie | `/jobs/[id]-[slug] (утас: күүки + toast)` | 3 | 390 | ✅ |
| 9 | Pub-Company | `/companies/[slug]` | 3 | 1440 · 390 | ✅ |
| 10 | Pub-Employers | `/employers` | 3 | 1440 · 390 | ✅ |
| 11 | Pub-Services | `/services` | 3 | 1440 · 390 | ✅ |
| 12 | Pub-Special | `/special-services` | 3 | 1440 · 390 | ✅ |
| 13 | Pub-Special-Sent | `/special-services (илгээсэн)` | 3 | 1440 · 390 | ✅ |
| 14 | Pub-About | `/about` | 3 | 1440 · 390 | ✅ |
| 15 | Pub-Contracts | `/contracts` | 3 | 1440 · 390 | ✅ |
| 16 | Pub-Privacy | `/privacy` | 3 | 1440 · 390 | ✅ |
| 17 | Dlg-Filters | Цонх | 3 | 834 · 390 | ✅ |
| 18 | Dlg-Menu | Цонх | 3 | 390 | ✅ |
| 19 | State-Home-Loading | `/ (Skeleton, сервер 1 секундээс удаан үед)` | 3 | 1440 · 390 | ✅ |
| 20 | State-Home-Error | `/ (жагсаалт ачаалж чадаагүй)` | 3 | 1440 · 390 | ✅ |
| 21 | Dlg-Login | Цонх | 4 | 1440 · 390 | ✅ |
| 22 | Dlg-Login-Emp | Цонх | 4 | 1440 · 390 | ✅ |
| 23 | Dlg-Otp-Sent | Цонх | 4 | 1440 · 390 | ✅ |
| 24 | Dlg-Otp-Wrong | Цонх | 4 | 1440 · 390 | ✅ |
| 25 | Dlg-Otp-Expired | Цонх | 4 | 1440 · 390 | ✅ |
| 26 | Dlg-Otp-Locked | Цонх | 4 | 1440 · 390 | ✅ |
| 27 | Dlg-Session | Цонх | 4 | 1440 · 390 | ✅ |
| 28 | Dlg-Register | Цонх | 4 | 1440 · 390 | ✅ |
| 29 | Dlg-Quick | Цонх | 4 | 1440 · 390 | ✅ |
| 30 | Dlg-Apply | Цонх | 4 | 1440 · 390 | ✅ |
| 31 | Dlg-Apply-Done | Цонх | 4 | 1440 · 390 | ✅ |
| 32 | Dlg-Help | Цонх | 4 | 1440 · 390 | ✅ |
| 33 | Dlg-Help-Sent | Цонх | 4 | 1440 · 390 | ✅ |
| 34 | Dlg-Alert | Цонх | 4 | 1440 · 390 | ✅ |
| 35 | Dlg-Share | Цонх | 4 | 1440 · 390 | ✅ |
| 36 | Dlg-Report | Цонх | 4 | 1440 · 390 | ✅ |
| 37 | Sys-Auth | `/login?next=… (хамгаалагдсан хуудас руу зочин орох)` | 4 | 1440 · 390 | ✅ |
| 38 | Seeker-Overview | `/me` | 5 | 1440 · 834 · 390 | ✅ |
| 39 | Seeker-Anket | `/me/anket` | 5 | 1440 · 390 | ✅ |
| 40 | Seeker-Match | `/me/matches` | 5 | 1440 · 390 | ✅ |
| 41 | Seeker-Offers | `/me/offers` | 5 | 1440 · 390 | ✅ |
| 42 | Seeker-Apps | `/me/applications` | 5 | 1440 · 390 | ✅ |
| 43 | Seeker-Saved | `/me/saved` | 5 | 1440 · 390 | ✅ |
| 44 | Seeker-Alerts | `/me/alerts` | 5 | 1440 · 390 | ✅ |
| 45 | Seeker-Settings | `/me/settings` | 5 | 1440 · 390 | ✅ |
| 46 | Dlg-Confirm | Цонх | 5 | 1440 · 390 | ✅ |
| 47 | Emp-Home | `/employer` | 6 | 1440 · 834 · 390 | ✅ |
| 48 | Emp-HomeUnverified | `/employer (байгууллага баталгаажаагүй)` | 6 | 1440 · 390 | ✅ |
| 49 | Emp-Post | `/employer/post` | 6 | 1440 · 390 | ✅ |
| 50 | Emp-PostDone | `/employer/post (илгээсэн)` | 6 | 1440 · 390 | ✅ |
| 51 | Emp-Ads | `/employer/jobs` | 6 | 1440 · 390 | ✅ |
| 52 | Emp-Apps | `/employer/applications` | 6 | 1440 · 390 | ✅ |
| 53 | Emp-Pool | `/employer/pool` | 6 | 1440 · 390 | ✅ |
| 54 | Emp-Stats | `/employer/stats` | 6 | 1440 · 390 | ✅ |
| 55 | Emp-Msgs | `/employer/messages` | 6 | 1440 · 390 | ✅ |
| 56 | Emp-Org | `/employer/org` | 6 | 1440 · 390 | ✅ |
| 57 | Emp-Contract | `/employer/contract` | 6 | 1440 · 390 | ✅ |
| 58 | Emp-Extra | `/employer/extra` | 6 | 1440 · 390 | ✅ |
| 59 | Dlg-Cand | Цонх | 6 | 1440 · 390 | ✅ |
| 60 | State-Job-Pending | `/jobs/[id]-[slug] (status=pending, эзэн нь харна)` | 6 | 1440 · 390 | ✅ |
| 61 | Admin-Home | `/admin` | 7 | 1440 | ✅ |
| 62 | Admin-Orgs | `/admin/orgs` | 7 | 1440 | ✅ |
| 63 | Admin-Ads | `/admin/jobs` | 7 | 1440 | ✅ |
| 64 | Admin-Reports | `/admin/reports` | 7 | 1440 | ✅ |
| 65 | Admin-Msgs | `/admin/messages` | 7 | 1440 | ✅ |
| 66 | Admin-Special | `/admin/special` | 7 | 1440 | ✅ |
| 67 | Sys-Offline | `Офлайн баннер / хуудас` | 8 | 1440 · 390 | ✅ |
| 68 | Sys-Maintenance | `Засварын хуудас (тохиргоогоор)` | 9 | 1440 · 390 | ✅ |

## Нээлттэй асуултууд

### Хэрэглэгч (Холбоо, зуучлалын баг)

1. **Орлуулагчийн бодит утга (15):** үүсгэсэн он, имэйл, утас, Facebook, хаяг, Холбооны сайтын хаяг, байгууллагын албан ёсны нэр,
   регистр, гэрээний хувилбар, хүчинтэй огноо, маягтын жишээ текст. `npm run check:placeholders` бүрэн жагсаалтыг гаргана.
2. **Домэйн.** Canonical хаяг, HSTS-ийн хамрах хүрээ үүнээс хамаарна.
3. **Амлалтууд үнэн үү:** нээлтийн хугацаанд үнэгүй, зар 30 хоног хүчинтэй, байгууллагыг 1 ажлын өдөрт, зарыг 4 цагт хянана.
4. **Админы «Хэрэглэгчид» хэсэг** хэрэгтэй юу? Artboard, endpoint байхгүй, цэсэд «Удахгүй» гэж байна.
5. **Бэлэн хариунууд** (`src/lib/admin/replies.ts`), мэдээлэл өгсөн хүнд илгээх хариуны текст.
6. **Нүүрний хайлтын санал болголт** (combobox) v1-д орох уу? Artboard байхгүй, одоо энгийн хайлтын талбар.
7. **Утасны гарчиг 20px.** Дизайн систем 24px гэдэг, artboard-ыг дагасан. Хэвээр үлдээх үү?
8. **Мониторинг, аналитик** ямар үйлчилгээгээр вэ? Одоо аль нь ч байхгүй.

### Backend

Дэлгэрэнгүй, дугаартай жагсаалт: [BACKEND-HANDOFF.md](../BACKEND-HANDOFF.md#нээлттэй-асуулт). Эхэлж шийдэх нь:

1. 27 «санал» endpoint (админых бүгд) болон гэрээний v0 хэлбэрийг батлах.
2. Session-ий хугацаа, OTP-ийн хязгаар, SMS үйлчилгээ, админы нэмэлт хамгаалалт (Б1, Б2, Б5).
3. Backend-д зөвхөн frontend хандахыг яаж баталгаажуулах (Б4).
4. CV файл хадгалах арга (В1). Сонголтоос хамаарч гэрээ өөрчлөгдөнө. 4.5–5MB файл Vercel дээр одоогоор илгээгдэхгүй.
5. Түр хаасан байгууллагын бусад зар, нийтлэгдсэн зарыг засахад хуучин хувилбар үлдэх эсэх (Г4, Г5).
6. Мэдэгдлийн суваг, мессежийн realtime (Е1–Е3). Одоо 30 секунд тутмын polling.

### Хуульч

1. Гурван гэрээ, нууцлалын бодлогын текст. Гэрээний хуудас одоо «Хуульчийн хяналт хүлээгдэж байна» мэдэгдэлтэй.
2. Хувийн мэдээлэл хадгалах хугацаа, бүртгэл устгасны дараа өргөдөл, логт юу үлдэх.
3. Анкетыг ажил олгогчид харуулах, CSV-ээр татах, SMS илгээх зөвшөөрлийн үг хэллэг.
4. Күүкины мэдэгдэл хангалттай эсэх (одоо зөвхөн шаардлагатай күүки).

## Production-д гаргахаас өмнө

Бүтэн жагсаалт: [GO-LIVE.md](../GO-LIVE.md). Дараалал:

1. Backend нээлттэй асуултуудад хариулж, гэрээг `openapi.yaml`-д эцэслэнэ.
2. Нийтийн бүлгүүдийг (`taxonomies`, `jobs`, `companies`) `api:smoke`-оор шалгаж, staging-д live болгоно.
3. `auth` ба үлдсэн бүх бүлгийг нэг дор live болгоно (session нэг).
4. Орлуулагчийн утга, хуульчийн хянасан текстийг оруулна.
5. Vercel Pro, домэйн, SSL, `NEXT_PUBLIC_ENV=production`, Deployment Protection-ийн шийдвэр.
6. Алдааны мониторинг холбоно, буцаах алхмыг нэг удаа туршина.
7. Бодит утсан дээр гол урсгалыг шалгаад нээнэ.

## Мэдэж байх эрсдэл

- Бүх шалгалт mock өгөгдөл дээр. Жинхэнэ backend-ийн хурд, өгөгдлийн хэмжээ, SMS шалгагдаагүй.
- Preview дээр mock өгөгдөл серверийн санах ойд тул хадгалсан өөрчлөлт алга болж болно.
- Vercel Functions 4.5MB-аас том хүсэлт авдаггүй, CV-ийн хязгаар 5MB. Энэ завсрын файлтай хүн ойлгомжгүй алдаа харна.
- CSP `'unsafe-inline'`-тай (D-017). `/`, `/me`, `/employer` хүсэлт бүрт серверээс зурагдана (D-018).
- iPhone, Android бодит төхөөрөмж дээр шалгаагүй. WebKit, Chromium-ийн утасны хэмжээгээр шалгасан.
