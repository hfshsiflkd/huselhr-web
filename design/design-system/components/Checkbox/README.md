# Checkbox

Олон сонголттой шүүлтүүр, зөвшөөрөл: native `<input type="checkbox">` (`accent-color: brand`), мөрийн өндөр 44px.

```html
<label class="hr-check"><input type="checkbox">Худалдааны төлөөлөгч<span class="hr-count">5</span></label>
```

## Төлөв
- **Фокус**: checkbox-д 2px `focus-ring` (offset 2px).
- **Идэвхгүй**: 0 илэрцтэй шүүлтүүрийн сонголтыг `disabled` + `hr-check.is-disabled` болгоно (идэвхгүй биш атлаа бүдэг текст хэрэглэхгүй — WCAG 1.4.3).
- **Алдаа**: `fieldset` дотор, бүлгийн доор `hr-error-text`.
- Hover, ачаалж буй төлөв байхгүй; шүүлтүүр өөрчлөгдөхөд жагсаалт Skeleton-оор ачаална.

## Дүрэм
- Бүлэг бол `<fieldset class="hr-fieldset">` + `<legend class="hr-label">`.
- Тоо (`hr-count`) `muted` өнгөтэй, мөрийн баруун талд.
