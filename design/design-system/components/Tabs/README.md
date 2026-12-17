# Tabs

Нэг хуудасны доторх хэсгүүдийг солих: зарын төрөл (хэвтээ таб), самбарын хэсгүүд (desktop-д босоо цэс, таблетад хэвтээ таб + «Бусад ▾», утсанд «Хэсэг: … ▾» сонгогч). Хэвтээ гүйлгэдэг, тасардаг цэс хэрэглэхгүй.

## Самбарын цэс дэлгэцийн өргөнөөр (шийдвэрлэсэн)
| Өргөн | Хэлбэр | Класс |
|---|---|---|
| Desktop ≥1100px | Зүүн талын босоо цэс (248px) | `hr-tabs hr-tabs--vertical` |
| Таблет 768–1099px | Хэвтээ таб; багтахгүй табууд «Бусад ▾» цэс рүү орно | `hr-tabs hr-tabs--overflow` + `hr-tabs__more` |
| Утас ≤767px | «Хэсэг: [сонгосон хэсэг] ▾» сонгогч | `hr-tabs-select` |

Таблетад эхний 4 хэсэг (хамгийн их хэрэглэгддэг) таб хэвээр, бусад нь «Бусад» цэсэнд. Сонгосон хэсэг цэс дотор байвал «Бусад» товч тэр хэсгийн нэрийг сонгогдсон зураастай харуулна (`is-current`), цэсний мөр `aria-current="page"`.

## Бүтэц
Зарын төрөл (нэг хуудас дотор агуулга солих): `role="tablist"` > `role="tab"` `aria-selected` (+ `aria-controls`), идэвхтэй табад `tabindex="0"`, бусдад `-1`; ←→ (босоод ↑↓) шилжинэ.

Самбарын хэсэг (өөр хуудас руу шилжих): `<nav aria-label>` доторх холбоос `a.hr-tab`, идэвхтэйд `aria-current="page"`. «Бусад» нь `aria-haspopup="menu"` `aria-expanded` товч; цэс Menu-гийн дүрмээр (↑↓, Esc хааж фокус товч руу буцна).
```html
<nav aria-label="Ажил олгогчийн самбар"><div class="hr-tabs hr-tabs--overflow">
  <a class="hr-tab" href="…" aria-current="page">Тойм</a> …
  <div class="hr-tabs__more"><button class="hr-tab hr-tab--more" aria-haspopup="menu" aria-expanded="false">Бусад<svg …></svg></button>
    <div class="hr-popover" hidden><div class="hr-menu" role="menu"><a class="hr-menu__item" role="menuitem" href="…">Статистик</a> …</div></div></div>
</div></nav>
<label class="hr-tabs-select"><span class="hr-tabs-select__label">Хэсэг:</span><span class="hr-select-wrap"><select class="hr-select">…</select><svg …></svg></span></label>
```
`hr-tabs--collapse` + `hr-tabs-select` хослолыг ашиглавал утсанд CSS өөрөө солино (сонгогч зөвхөн ≤767px-д харагдана).

## Төлөв
Сонгогдсон `ink` + 2px `brand` доогуур зураас (босоод `brand-tint-2` дэвсгэр); hover `ink`; фокус хүрээ; идэвхгүй `ink-disabled`. Тоо `hr-tab__count` эсвэл Badge. Сонгогчийн фокус: бүхэл хүрээ `brand` + фокусын цагираг.
