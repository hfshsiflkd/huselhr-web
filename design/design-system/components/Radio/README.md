# Radio

Нэг сонголттой бүлэг: native `<input type="radio">` нэг `name`-тэй, `fieldset` + `legend` дотор. Нэг сонголттой бүлгийг aria-pressed товчоор БҮҮ хий (WCAG 4.1.2).

## Хувилбар
- `hr-check`: энгийн жагсаалт (ажлын цаг, давтамж).
- `hr-choice`: тайлбартай сонголтын карт (нэвтрэх үүрэг, «Сэжигтэй зар мэдээлэх»-ийн шалтгаан). Сонгогдсон үед `brand` хүрээ, `brand-tint-1` дэвсгэр. Хүрээ `control-border`.

## Гар
Tab бүлэг рүү орно, ↑↓/←→ сонголт солино (native radio үүнийг өөрөө хийнэ).

```html
<fieldset class="hr-fieldset"><legend class="hr-label">Шалтгаан</legend>
  <label class="hr-choice"><input type="radio" name="reason" value="fee"><span>Ажилд орохын тулд төлбөр шаардсан</span></label>
</fieldset>
```
