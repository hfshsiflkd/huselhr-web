# Badge

Тоог харуулах дугуй тэмдэг: уншаагүй, шинэ зүйлийг `badge-unread`, нийт тоо ширхэгийг `brand` өнгөөр.

## Дүрэм
- `hr-badge--unread` (#C4320A): уншаагүй мэдэгдэл, шинэ санал, шинэ өргөдөл. Хэрэглэгчээс үйлдэл хүлээж буй.
- `hr-badge--count` (`brand`): хадгалсан зар, сонгосон шүүлтүүрийн тоо гэх мэт мэдээллийн тоо.
- Өөр өнгө (улбар шар гэх мэт) бүү хэрэглэ.
- Дүрстэй товч дээр `hr-badge--on-icon`; дэлгэц уншигчид тоог товчны `aria-label`-д оруул («Мэдэгдэл, 2 уншаагүй»), тэмдэгт `aria-hidden="true"`.
- 99-өөс их бол «99+».

```html
<button class="hr-iconbtn" aria-label="Мэдэгдэл, 2 уншаагүй">…<span class="hr-badge hr-badge--unread hr-badge--on-icon" aria-hidden="true">2</span></button>
```
