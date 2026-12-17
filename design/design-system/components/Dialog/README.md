# Dialog

Хуудсыг орхилгүй богино үйлдэл хийх цонх: толгой (гарчиг + хаах), бие, доод хэсэг (товчнууд). Утсанд (≤767px) доороос sheet хэлбэрээр гарна.

## Бүтэц
```html
<div class="hr-overlay">
  <div class="hr-dialog" role="dialog" aria-modal="true" aria-labelledby="t">
    <div class="hr-dialog__head"><h2 class="hr-dialog__title" id="t">Анкет илгээх</h2><button class="hr-iconbtn" aria-label="Хаах">…</button></div>
    <div class="hr-dialog__body">…</div>
    <div class="hr-dialog__foot"><button class="hr-btn hr-btn--sec">Болих</button><button class="hr-btn hr-btn--cta">Анкет илгээх</button></div>
  </div>
</div>
```
Өргөн 520px (`hr-dialog--lg` 720px), булан `radius-xl`, сүүдэр `shadow-lg`, бүрхүүл `overlay`.

## Эцсийн товчны өнгө
- Цонх улбар шар `cta` үйлдлийг үргэлжлүүлж байвал («Анкет илгээх» → цонх) эцсийн товч `cta`. Ард байгаа хуудас бүрхүүлийн доор `inert` тул нэг давхаргад нэг улбар шар товч хэвээр.
- Бусад цонхонд эцсийн товч `pri` («Холбоос хуулах», «Хадгалах», «Нэвтрэх»), устгах, хаах бол `danger` (ConfirmDialog).
- «Болих» үргэлж зүүн талд `sec`.

## Гарын дүрэм (заавал)
1. Нээхэд фокус цонхны эхний удирдлага руу (эсвэл гарчиг руу) шилжинэ.
2. Tab / Shift+Tab цонхны дотор эргэлдэнэ (focus trap); ард байгаа хуудас `inert`.
3. Esc хаана; бүрхүүл дээр дарахад хаана (маягтад бөглөсөн өгөгдөл байвал ConfirmDialog асууна).
4. Хаагдахад фокус цонхыг нээсэн элемент рүү буцна.
5. Нэг сонголттой бүлэг (шалтгаан, хэрэглэгчийн төрөл) нь radiogroup (Radio).

Хөгжүүлэлтэд Radix Dialog эдгээрийг шийднэ.

## Хийхгүй
- Цонхон дээр цонх бүү нээ (ConfirmDialog-оос бусад).
- Урт маягт (зар оруулах) цонхонд биш, хуудсанд.
