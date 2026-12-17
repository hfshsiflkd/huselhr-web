# Toggle

Шууд хэрэгжих асаах/унтраах тохиргоо: `role="switch"` `aria-checked`. Унтраалттай зам `control-border` (3.26:1), асаалттай `brand`.

```html
<div class="hr-switch">
  <div><div>SMS-ээр мэдэгдэл авах</div><div class="hr-hint">…</div></div>
  <button type="button" class="hr-toggle" role="switch" aria-checked="false" aria-label="SMS мэдэгдэл"></button>
</div>
```

## Төлөв
- Харагдах хэмжээ 44×26, товших талбай `::before`-оор 44px.
- **Ачаалж буй**: серверт хадгалж байхад тайлбарын мөрөнд spinner + «Хадгалж байна…».
- **Алдаа**: хадгалж чадаагүй бол өмнөх төлөв рүү буцаж, `hr-error-text`.
- **Идэвхгүй**: `disabled`, `line-strong` зам.

## Дүрэм
- Хадгалах товч шаардах тохиргоонд Checkbox ашигла; Toggle шууд хэрэгжинэ.
- `aria-label` эсвэл `aria-labelledby`-ээр мөрийн текстийг холбо.
