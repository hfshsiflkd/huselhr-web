# ХҮСЭЛ HR — дизайн хүлээлгэн өгөх багц

Next.js frontend-ийг энэ багцаас бүтээнэ. Repo-д `design/` нэрээр хадгалж, зөвхөн уншина (засахгүй).

Эх: Design canvas https://claude.ai/artifact/3KQyyYefA23ivRwcTxoyL4 · Дизайн систем https://claude.ai/artifact/ViELicHR877mBMRnsxYasr · Багцалсан огноо 2026.12.17.

## Агуулга

| Зам | Юу вэ | Хэрхэн ашиглах |
| --- | --- | --- |
| `index.html` | Бүх artboard-ын жагсаалт | Браузерээр нээж дэлгэц бүрийг харна |
| `artboards/*.html` | 132 artboard, 68 дэлгэц (`-D` 1440, `-T` 834, `-M` 390) | Байрлал, текст, төлөвийн жишиг. Заасан өргөнөөр харьцуулна |
| `design-system/` | Токен (`tokens.css`, `tokens.json`), компонентын CSS (`components/bundle.css`), дүрэм (`README.md`, `content.md`, `accessibility.md`), компонент бүрийн `README.md` ба `preview.html` | `tokens.css`, `bundle.css`-ийг өөрчлөлтгүй апп руу хуулна. `hr-` классыг React компонентоор ороож ашиглана |
| `prototype-layout.css` | Хуудасны байрлалын CSS (`s-` классууд) | Жишиг. CSS Modules руу шилжүүлнэ, токеноор |
| `assets/` | ХҮСЭЛ HR лого (PNG), Холбооны лого (JPG) | `public/` руу |
| `SCREENS.md`, `screens.json` | Дэлгэц ↔ URL ↔ нэвтрэлт ↔ artboard файл | Route бүтэц, ажлын жагсаалт |
| `DECISIONS.md` | Батлагдсан шийдвэр, нээлттэй асуулт | Дизайн системээс зөрвөл энэ давуу |
| `API-ENDPOINTS.md` | API гэрээний ноорог, холболтын загвар, орчны хувьсагч | `contracts/openapi.yaml`-ийг эндээс гаргана |
| `data-jobs.sample.json` | Artboard дээрх 8 зарын контент | Mock fixture-ийн эх (API хэлбэр биш) |

## Эх сурвалжийн давуу эрэмбэ

1. `DECISIONS.md`
2. `design-system/README.md` ба компонент бүрийн `README.md`
3. `artboards/*.html` (харагдах байдал, текст)
4. `prototype-layout.css` (зөвхөн жишиг)

## Тэмдэглэл

- Artboard нь Golos Text фонтыг Google Fonts-оос ачаална. Апп-д `next/font`-оор (кирилл дэд олонлог) ачаална.
- Дүрс: lucide 0.468.0 (албан ёсны). Апп-д `lucide-react@0.468.0`.
- `preview.html` файлууд дизайн системийн орчинд ажилладаг. Энд шууд нээвэл CSS-гүй харагдаж болно; кодыг нь жишиг болгон уншина.
- `[..]` хаалттай текст бол орлуулагч. Бодит утгаар бүү соль.
