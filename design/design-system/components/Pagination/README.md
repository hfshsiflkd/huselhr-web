# Pagination

Урт жагсаалтыг хуудаслах. Desktop, таблетад дугаартай хуудаслалт (44px товч), утсанд «Цааш үзэх (N)» товч жагсаалтын доор нэмж ачаална.

```html
<nav class="hr-pagination" aria-label="Хуудаслалт">
  <span class="hr-pagination__range">1–8 / 18 зар</span>
  <div class="hr-pager"><button class="hr-pager__btn" aria-label="Өмнөх хуудас" disabled>…</button><button class="hr-pager__btn" aria-current="page">1</button>…</div>
  <div class="hr-loadmore"><span class="hr-pagination__range">8 / 18 зар</span><button class="hr-btn hr-btn--sec hr-btn--block">Цааш үзэх (10)</button></div>
</nav>
```
CSS утсанд `hr-pager`-ийг нууж `hr-loadmore`-ийг харуулна.

## Дүрэм
- Хуудас бүр 8 зар (бүх дэлгэцэнд ижил); «Цааш үзэх» дараагийн 8-ыг нэмнэ, үлдсэн тоог хаалтад.
- Тоолуур «1–8 / 18 зар» хуудаслалтын өмнө.
- Дугаарын жагсаалт 7-оос олон бол «…» ашигла: 1 … 4 5 6 … 12.
- Шинэ хуудас ачаалахад фокус жагсаалтын гарчиг руу шилжинэ.
