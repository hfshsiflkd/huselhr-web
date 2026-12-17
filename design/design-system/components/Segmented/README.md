# Segmented

2–6 сонголттой нэг сонголттой шүүлтүүр, горим: өргөдлийн шат, мэдэгдлийн давтамж. Сонгогдсон хэсэг `brand` дэвсгэр, цагаан текст (WCAG 1.4.11).

## Бүтэц, гар
`role="radiogroup"` + `aria-label`, хэсэг бүр `role="radio"` `aria-checked`. Roving tabindex: сонгогдсонд `tabindex="0"`, бусдад `-1`; ←→ шилжиж сонгоно.

```html
<div class="hr-seg" role="radiogroup" aria-label="Шат">
  <button type="button" class="hr-seg__item" role="radio" aria-checked="true" tabindex="0">Бүгд</button>
  <button type="button" class="hr-seg__item" role="radio" aria-checked="false" tabindex="-1">Шинэ</button>
</div>
```

## Төлөв
Сонгогдсон `brand`/`on-dark`; hover `line` дэвсгэр; фокус хүрээ; идэвхгүй `ink-disabled`. Өндөр 44px.

## Хийхгүй
- 6-аас олон сонголтод бүү хэрэглэ (Select). Утсанд мөр хуваагдвал зөвшөөрнө.
