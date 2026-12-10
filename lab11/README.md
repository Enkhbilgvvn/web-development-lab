# Лаб 11. DOM ба Event: tab, lightbox, like, аюулгүй хайлт

`index.html`: цомог. `tests.html`: цэвэр функцийн 13 тест.

| Даалгавар | Хаана |
|---|---|
| 1. `createCounter` (closure), `toggleInSet` (шинэ Set буцаана), like товч | `js/pure.js`, `js/app.js`. Like дарахад жагсаалт дахин зурагдах ч focus тухайн like товч дээр буцаж очно |
| 2. Tab: `wrapIndex`, `tabIndexFromKey`, `filterByTab` | `js/pure.js` (цэвэр функц), `js/tabs.js` (DOM). Сум, Home, End товчоор шилжинэ. `role="tab"`, `aria-selected`, roving `tabindex` |
| 3. Lightbox: `stepIndex`, `captionText`, `<dialog>` | `js/lightbox.js`. ←/→ сумаар шилжинэ, Esc эсвэл "Хаах" товчоор хаагдана, хаагдахад focus нээсэн зураг руугаа буцна |
| 4. XSS засвар: `escapeHtml`, `debounce` | `js/echo.js`, `js/pure.js` |
| 5. Хулгана ашиглахгүй ажиллуулах, Lighthouse | Доор |

## XSS нүх ба засвар

Эхний хувилбарт хэрэглэгчийн бичсэн текстийг шууд HTML болгож байсан:

```js
echo.innerHTML = `«<strong>${query}</strong>» хайлтаар ${count} зураг олдлоо.`;
```

Хайлтын талбарт `<img src=x onerror=alert(1)>` гэж бичихэд browser үүнийг жинхэнэ `<img>` элемент болгож, `onerror` дахь JavaScript ажилладаг. Халдагч хүн ийм аргаар хэрэглэгчийн cookie хулгайлах зэрэг ямар ч код ажиллуулж чадна.

Засвар: `escapeHtml()` нь `& < > " '` тэмдэгтүүдийг `&amp; &lt; &gt; &quot; &#39;` болгон хувиргадаг тул оруулсан текст код биш, жирийн текст болж харагдана. Карт зурахдаа бүх газарт `textContent` ашигласан, учир нь энэ нь HTML-ийг огт тайлбарладаггүй.

`debounce(fn, 300)` нь хэрэглэгч бичиж дуустал 300 мс хүлээж, зөвхөн сүүлийн удаа шүүлтүүр ажиллуулна. Ингэснээр үсэг бүр дээр дахин зурахгүй.

## Гараар шалгасан нь (хулгана ашиглахгүй)

| Үйлдэл | Товч | Үр дүн |
|---|---|---|
| Үндсэн агуулга руу шилжих | Tab → Enter | ✔ "Skip link" |
| Хайх | Tab, бичих | ✔ 300 мс-ийн дараа шүүнэ |
| Tab солих | ← → Home End | ✔ |
| Зураг томруулах | Tab → Enter | ✔ Dialog нээгдэнэ |
| Lightbox-д шилжих | ← → | ✔ Төгсгөлөөс эхэнд эргэнэ |
| Lightbox хаах | Esc | ✔ Focus зураг руугаа буцна |
| Like | Enter / Space | ✔ Focus like товч дээр үлдэнэ |

## Lighthouse

| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| 98 | 100 | 100 | 100 |

Анхны хэмжилтэд Accessibility 98 гарсан (гарчгийн дараалал h1 → h3 болж үсэрсэн). Card-ын гарчгийг h2 болгож зассан.
