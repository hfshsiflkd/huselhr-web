# Select

Жагсаалтаас нэгийг сонгох талбар: native `<select>`, баруун талд `chevron-down` дүрс.

```html
<label class="hr-field">
  <span class="hr-label">Байршил</span>
  <span class="hr-select-wrap"><select class="hr-select">…</select><svg …chevron-down…></svg></span>
</label>
```

## Төлөв
Input-тэй ижил: hover `ink-3`, фокус `brand` + хүрээ, идэвхгүй `surface-3`, алдаа `aria-invalid`. **Ачаалж буй**: сонголтууд серверээс ирж байхад `disabled` + `aria-busy="true"`, «Ачаалж байна…» сонголт, spinner.

## Дүрэм
- Сонголт 5-аас цөөн бол Radio эсвэл Segmented ашигла.
- Эхний хоосон сонголт «Сонгоно уу» эсвэл «Бүх …» (шүүлтүүрт).
- Сонголтын жагсаалтыг `<select>` дотор шууд бич (давталтаар биш, статикаар үүсгэ).
