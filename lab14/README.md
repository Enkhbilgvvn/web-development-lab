# Лаб 14. Node серверийг PHP-ээр сольж, frontend-ийг өөрчлөхгүй ажиллуулах

Лаб 13 байгаагүй тул "өмнөх лабын Node сервер"-ийг `node-server/server.js`-д бичсэн. `public/` доторх frontend нь хоёр сервер дээр **нэг ч мөр өөрчлөлтгүйгээр** ажиллана. Хуудасны дээд хэсэгт аль сервер ажиллаж байгааг харуулна.

## Ажиллуулах

```powershell
cd lab14
php -S localhost:8000 router.php      # PHP сервер → http://localhost:8000
node node-server/server.js            # Node сервер → http://localhost:3000
```

Тест:

```powershell
php tests/run.php                     # Даалгавар 1–4 (142 тест)
php tests/http.php                    # 14 жинхэнэ HTTP тест (PHP сервер ажиллаж байх ёстой)
php tests/concurrency.php 8 50        # Даалгавар 5: зэрэг like, flock
```

PHP суугаагүй бол: `winget install PHP.PHP.8.4`. `mbstring` идэвхгүй байсан ч код ажиллана.

## Бүтэц

| Файл | Агуулга |
|---|---|
| `php/functions.php` | Даалгавар 1: `e`, `input_string`, `input_int`, `norm_text`, `mn_compare`, `filter_photos`, `paginate` |
| `php/validation.php` | Даалгавар 2: `validate_submission` (мөн `validate_photo`) |
| `submit.php` | Даалгавар 2: санал хүсэлтийн form: серверийн шалгалт, sticky form, PRG, XSS хамгаалалт |
| `php/store.php` | Даалгавар 3: `list_photos`, `like_photo`, `create_photo`, `flock`-той JSON хадгалалт |
| `php/api.php` | Даалгавар 4: `cors_headers`, `route_api` |
| `router.php` | `php -S`-ийн router: `/api/*` → API, `/submit.php`, бусад нь `public/` |
| `public/` | Frontend (fetch) |
| `data/photos.seed.json` | Анхны өгөгдөл. Сервер анх асахдаа `photos.json` болгож хуулна |

## API

| Method | Хаяг | Хариу |
|---|---|---|
| GET | `/api/photos?q=&tag=&sort=title\|likes&page=&per=` | 200 `{items, page, pages, total, perPage, tags}` |
| POST | `/api/photos` (JSON `{title, place, tags}`) | 201 + `Location`, эсвэл 422 `{errors}`, 400 |
| POST | `/api/photos/{id}/like` | 200 `{id, likes}`, эсвэл 404 |
| OPTIONS | дээрх хаягууд | 204, CORS preflight |
| бусад method | | 405 + `Allow: GET, POST, OPTIONS` |

## Тестийн үр дүн

| Даалгавар | Тест |
|---|---|
| 1. Цэвэр функцүүд | 57 / 57 |
| 2. validate_submission, submit.php | 33 / 33 |
| 3. list_photos, like_photo, create_photo | 31 / 31 + HTTP 14 / 14 |
| 4. cors_headers, route_api | 21 / 21 |

## Аюулгүй байдал

- **XSS:** Хэрэглэгчийн оруулсан утгыг HTML-д гаргах бүрт `e()` (`htmlspecialchars`, `ENT_QUOTES`) ашигласан. Өгөгдөлд түүхий утга хадгалагдаж, зөвхөн харуулах үед escape хийгдэнэ.
- **PRG (Post/Redirect/Get):** Амжилттай илгээсний дараа `303 See Other`-оор дахин чиглүүлнэ. Ингэснээр F5 дарахад form дахин илгээгдэхгүй. Амжилтын мэдээллийг session-д нэг удаа хадгална.
- **Sticky form:** Алдаа гарвал хэрэглэгчийн оруулсан утгууд хадгалагдаж, алдаа тус бүр талбарынхаа доор `aria-describedby`-аар холбогдож харагдана.
- **CORS:** `*` биш, зөвшөөрөгдсөн origin-уудын жагсаалт ашигласан. Бусад origin-д `Access-Control-Allow-Origin` header өгөхгүй.
- **Static файл:** `realpath` ашиглан `public/`-ээс гадуурх файлыг (`../data/photos.json` гэх мэт) өгөхгүй.

## Даалгавар 5: зэрэг like ба flock

8 процесс нэг зурагт тус бүр 50 удаа, нийт 400 удаа зэрэг like дарсан (Linux дээр хэмжсэн, өөрийн компьютер дээр `php tests/concurrency.php 8 50`-ийг ажиллуулж тоог шинэчилнэ):

| | Хүлээгдэж буй | Үр дүн | Хугацаа |
|---|---|---|---|
| `flock`-гүй | 400 | **Бичлэг бүхэлдээ устсан** | ≈100 мс |
| `flock`-тэй | 400 | **400**, нэг ч алдагдаагүй | ≈95 мс |

`flock`-гүй үед процессууд файлыг нэгэн зэрэг уншиж бичдэг. Нэг процесс файлыг хоосолж (`ftruncate`) бичих завсарт өөр процесс уншвал хоосон файл уншина. Тэгээд хоосон массив бичиж, бүх өгөгдлийг устгадаг. Хэрэв ийм зүйл болохгүй байсан ч хоёр процесс ижил утга (жишээ нь 10) уншаад хоёулаа 11 гэж бичвэл нэг like алдагдана (race condition, lost update).

`flock(LOCK_EX)` нь файлыг нэг удаад зөвхөн нэг процесс унших-өөрчлөх-бичих боломжийг олгодог тул бүх like тоологдсон. Хугацааны хувьд бараг ялгаагүй: нэг like-ийн ажил маш богино тул түгжээг хүлээх хугацаа мэдэгдэхүйц биш.
