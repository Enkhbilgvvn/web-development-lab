# Лаб 8. Bootstrap ба Tailwind CSS: нэг хуудас, хоёр арга

Лаб 6-ийн зургийн цомгийн хуудсыг Bootstrap болон Tailwind-ээр тус бүр бүтээж харьцуулсан.

| Хувилбар | Хаана | Ажиллуулах |
|---|---|---|
| Bootstrap 5.3.9 | `bootstrap/` | CDN-ээр холбосон тул `index.html`-ийг шууд нээнэ |
| Tailwind 4.3 | `tailwind/` | `npm install`, дараа нь `npm run build` → `dist/output.css` |

## Даалгавар бүр хаана байгаа вэ

| # | Даалгавар | Bootstrap | Tailwind |
|---|---|---|---|
| 1 | Navbar, 3 баганатай card grid, form validation | `navbar navbar-expand-lg`, `row row-cols-lg-3`, `needs-validation` + `was-validated` | `flex`, `grid lg:grid-cols-3`, `group-data-[submitted]:invalid:` |
| 2 | Build | CDN (`integrity` шалгалттай) | `@tailwindcss/cli` |
| 3 | Dark mode товч | `data-bs-theme="dark"` | `@custom-variant dark` + `data-theme="dark"` |
| 4 | Brand өнгө | `.btn-brand` нь `--bs-btn-bg` гэх мэт CSS variable-аар | `@theme { --color-brand }` → `bg-brand` класс |

## Хэмжилт

| Үзүүлэлт | Bootstrap | Tailwind |
|---|---|---|
| CSS файлын хэмжээ | 227.7 KB (gzip 30.6 KB) | 13.9 KB (gzip 3.5 KB) |
| JS файлын хэмжээ | 80.4 KB (gzip 23.9 KB), үүнээс 78.8 KB нь Bootstrap bundle | 2.1 KB (gzip 0.8 KB) |
| Нэг card-ын class тоо | 17 | 32 |
| Lighthouse: Performance | 87 | 100 |
| Lighthouse: Accessibility | 100 | 100 |
| Lighthouse: Best Practices | 100 | 100 |
| Lighthouse: SEO | 100 | 100 |
| First Contentful Paint | 2.1 s | 0.8 s |
| Largest Contentful Paint | 3.8 s | 1.3 s |

Lighthouse-ийг гар утасны горимоор (mobile, удаашруулсан сүлжээ) локал сервер дээр хэмжсэн. Нэг card-ын class тоонд `<article>` болон түүний доторх бүх элементийн class-ыг тоолсон.

## Дүгнэлт

Bootstrap бэлэн component-уудтай тул нэг card-д цөөн class (17) бичигддэг, navbar, form validation зэрэг нь бараг бэлэн ирдэг тул хурдан эхлэхэд тохиромжтой. Гэхдээ хуудсанд ашиглаагүй загвар, JavaScript бүгдээрээ хамт ачаалагддаг тул CSS, JS нийлээд 300 гаруй KB болж, Performance оноо 87, LCP 3.8 секунд болсон. Tailwind нэг card-д 2 дахин олон class (32) шаардаж HTML урт болдог ч build хийх үед зөвхөн ашигласан класс үлддэг тул CSS 14 KB буюу 16 дахин бага болж, Performance 100 оноо авсан. Иймд жижиг, хурдан ажиллах ёстой хуудсанд Tailwind, богино хугацаанд стандарт харагдах байдалтай хуудас хийхэд Bootstrap илүү тохиромжтой.
