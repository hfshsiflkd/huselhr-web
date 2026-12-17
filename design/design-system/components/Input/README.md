# Input

Нэг мөр текст оруулах талбар: шошго (`hr-label`), талбар (`hr-input`), туслах (`hr-hint`) эсвэл алдааны (`hr-error-text`) текст.

## Бүтэц
```html
<label class="hr-field">
  <span class="hr-label">Утасны дугаар</span>
  <input class="hr-input" type="tel" inputmode="numeric" autocomplete="tel" aria-describedby="phone-hint">
  <span class="hr-hint" id="phone-hint">8 оронтой дугаар</span>
</label>
```
Заавал биш талбарт: `<span class="hr-label">Имэйл <span class="hr-opt">(заавал биш)</span></span>`.

## Төлөв
- **Энгийн**: 44px, хүрээ `control-border` (3.26:1), текст 15px `ink`, placeholder `muted`.
- **Hover**: хүрээ `ink-3`.
- **Фокус**: хүрээ `brand` + 2px зай + 2px `focus-ring`.
- **Идэвхгүй**: `disabled`: `surface-3`, `ink-disabled`. Яагаад засах боломжгүйг hint-ээр хэл.
- **Ачаалж буй**: талбарын баруун талд `hr-spinner`, hint «… шалгаж байна…».
- **Алдаа**: `aria-invalid="true"` + `aria-describedby` → `hr-error-text` (13px, `bad`, `circle-alert`). Хүрээ `bad-border`, дэвсгэр `bad-surface`. Алдааг илгээх үед эсвэл талбараас гарахад харуул, бичиж байхад биш.

## Дүрэм
- Шошго үргэлж харагдана; placeholder шошгыг орлохгүй, зөвхөн жишээ формат.
- Тоон талбарт `inputmode="numeric"`; утсанд `type="tel"`, `autocomplete`-ийг тохируул.
- Алдааны текст юу буруу, яаж засахыг хэлнэ: «Утасны дугаар 8 оронтой байна.»
