# Лаб 10. Функц, массив, объект, class: цомгийн өгөгдөл боловсруулах

`index.html`: зургийн цомог (хайх, шошго, салбар, эрэмбэ, like, онцлох, зураг нэмэх)
`tests.html`: бүх функцийн тест (38 тест)

| Даалгавар | Файл |
|---|---|
| 1. Функц | `js/utils.js`: `clamp`, `average`, `greet`, `makeCounter`, `applyN`, `compose`. Бүгд arrow функц |
| 2. Массивын аргууд | `js/photoTools.js`: `filterByTag`, `filterByPlace`, `searchByTitle`, `sortByLikes`, `sortByDate`, `sortByTitle`, `topLiked`, `uniqueTags`. `for`/`while` ашиглаагүй, оролтыг өөрчлөхгүй |
| 3. Объект | `js/objectTools.js`: `pick`, `omit`, `merge`, `updatePhoto`, `addTag`, `removeTag`, `describe`, `groupByPlace`. Spread, destructuring, rest ашигласан |
| 4. class Album | `js/album.js`: `#photos` private талбар, `size`, `photos` (structuredClone-оор гүн хуулбар), `find`, `add`, `remove`, `like`, `toJSON`, `static from` |
| 4. Хуудас | `js/app.js`: `currentList()`, like товчны listener (event delegation), шүүлтүүрийн listener |
| 5. Алдаа олох | `js/bugs.js` |
| 6. Нэмэлт | `FeaturedAlbum extends Album`, `groupByPlaceNative` (Object.groupBy), зураг нэмэх form (Лаб 9-ийн validator), 5 нэмэлт тест |

## Алдаа олох (bugs.js)

| Функц | Алдаа | Яаж олсон | Засвар |
|---|---|---|---|
| `totalLikes` | `reduce`-д эхлэх утга өгөөгүй тул эхний объект өөрөө `sum` болж, `"[object Object]5..."` гэсэн мөр буцаадаг, хоосон массив дээр алдаа шиддэг | `console.log(sum)` | `reduce(..., 0)` |
| `lastPhoto` | `photos[photos.length]` нь массивын хязгаараас гардаг тул `undefined` | Breakpoint тавьж `photos.length`-ийг харсан | `photos[photos.length - 1]` |
| `hasTag` | `indexOf(tag) > 0` нь эхний байрлал (0)-д байгаа шошгыг олдоггүй | Тест: эхний шошгоор шалгахад `false` | `indexOf(tag) !== -1` |

## Object.groupBy

`groupByPlaceNative` нь `Object.groupBy(photos, ({ place }) => place)` ашиглана. caniuse.com-ын мэдээллээр Chrome 117, Edge 117, Firefox 119, Safari 17.4-өөс эхлэн дэмждэг (2024 оноос хойш бүх гол хөтөч). Хуучин хөтөч дэмждэггүй тул хуудас `reduce`-ээр бичсэн `groupByPlace`-ийг ашигладаг.

## Өгөгдөл хадгалах

Цомог өөрчлөгдөх бүрт `JSON.stringify(album)` (`toJSON`) хийгдэж `localStorage`-д хадгалагдана. Хуудас ачаалахад `FeaturedAlbum.from()`-оор сэргээнэ. "Анхны өгөгдөл рүү буцаах" товч хадгалсан өгөгдлийг устгана.
