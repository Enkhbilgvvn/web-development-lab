<?php

declare(strict_types=1);

require_once __DIR__ . '/../php/api.php';

$results = [];

function t(string $group, string $name, callable $fn): void
{
    global $results;
    try {
        $r = $fn();
        $results[] = [$group, $name, $r === true, $r === true ? '' : var_export($r, true)];
    } catch (Throwable $e) {
        $results[] = [$group, $name, false, get_class($e) . ': ' . $e->getMessage()];
    }
}

function same(mixed $a, mixed $b): bool|string
{
    return $a === $b ? true : json_encode($a, JSON_UNESCAPED_UNICODE) . ' ≠ ' . json_encode($b, JSON_UNESCAPED_UNICODE);
}

function tmp_store(): string
{
    $file = tempnam(sys_get_temp_dir(), 'lab14');
    copy(__DIR__ . '/../data/photos.seed.json', $file);
    return $file;
}

$photos = json_decode(file_get_contents(__DIR__ . '/../data/photos.seed.json'), true);

t('1', 'e() < > тэмдэгт', fn() => same(e('<b>'), '&lt;b&gt;'));
t('1', 'e() хашилт', fn() => same(e('"\''), '&quot;&#039;'));
t('1', 'e() амперсанд', fn() => same(e('a&b'), 'a&amp;b'));
t('1', 'e() тоо', fn() => same(e(42), '42'));
t('1', 'e() null', fn() => same(e(null), ''));
t('1', 'e() script', fn() => same(e('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;'));
t('1', 'e() кирилл өөрчлөгдөхгүй', fn() => same(e('Сайн уу'), 'Сайн уу'));
t('1', 'e() буруу UTF-8 → орлуулна', fn() => same(e("a\xC3"), "a\u{FFFD}"));
t('1', 'input_string байхгүй → default', fn() => same(input_string([], 'x', 'd'), 'd'));
t('1', 'input_string trim', fn() => same(input_string(['x' => '  Бат  '], 'x'), 'Бат'));
t('1', 'input_string массив → default', fn() => same(input_string(['x' => ['a']], 'x', 'd'), 'd'));
t('1', 'input_string урт хязгаар (UTF-8)', fn() => same(input_string(['x' => 'Монгол'], 'x', '', 3), 'Мон'));
t('1', 'input_string тоо → мөр', fn() => same(input_string(['x' => 5], 'x'), '5'));
t('1', 'input_string хоосон', fn() => same(input_string(['x' => ''], 'x', 'd'), ''));
t('1', 'input_int зөв', fn() => same(input_int(['p' => '3'], 'p', 1), 3));
t('1', 'input_int зайтай', fn() => same(input_int(['p' => ' 7 '], 'p', 1), 7));
t('1', 'input_int үсэг → default', fn() => same(input_int(['p' => '3a'], 'p', 1), 1));
t('1', 'input_int бутархай → default', fn() => same(input_int(['p' => '2.5'], 'p', 1), 1));
t('1', 'input_int байхгүй → default', fn() => same(input_int([], 'p', 9), 9));
t('1', 'input_int min', fn() => same(input_int(['p' => '-5'], 'p', 1, 1), 1));
t('1', 'input_int max', fn() => same(input_int(['p' => '500'], 'p', 1, 1, 50), 50));
t('1', 'input_int сөрөг зөвшөөрнө', fn() => same(input_int(['p' => '-5'], 'p', 0), -5));
t('1', 'input_int массив → default', fn() => same(input_int(['p' => [1]], 'p', 4), 4));
t('1', 'norm_text trim', fn() => same(norm_text('  а  '), 'а'));
t('1', 'norm_text олон зай', fn() => same(norm_text("а   б\tв"), 'а б в'));
t('1', 'norm_text жижиг үсэг', fn() => same(norm_text('ӨВӨЛ'), 'өвөл'));
t('1', 'norm_text латин', fn() => same(norm_text('HeLLo'), 'hello'));
t('1', 'norm_text хоосон', fn() => same(norm_text('   '), ''));
t('1', 'mn_compare ижил', fn() => same(mn_compare('бат', 'бат'), 0));
t('1', 'mn_compare а < б', fn() => same(mn_compare('ангир', 'бар') < 0, true));
t('1', 'mn_compare о < ө < п', fn() => same([mn_compare('о', 'ө') < 0, mn_compare('ө', 'п') < 0], [true, true]));
t('1', 'mn_compare у < ү < ф', fn() => same([mn_compare('у', 'ү') < 0, mn_compare('ү', 'ф') < 0], [true, true]));
t('1', 'mn_compare богино нь эхэнд', fn() => same(mn_compare('бат', 'батаа') < 0, true));
t('1', 'mn_compare том жижиг үсэг ялгахгүй', fn() => same(mn_compare('Өвөл', 'өвөл'), 0));
t('1', 'mn_compare usort', function () {
    $a = ['Үзлэг', 'Өнгөр', 'Манай баг', 'Тоног', 'Эмчилгээ', 'Олон'];
    usort($a, 'mn_compare');
    return same($a, ['Манай баг', 'Олон', 'Өнгөр', 'Тоног', 'Үзлэг', 'Эмчилгээ']);
});
t('1', 'mn_compare латин кириллээс өмнө', fn() => same(mn_compare('x', 'а') < 0, true));
t('1', 'filter_photos хоосон → бүгд', fn() => same(count(filter_photos($photos)), 8));
t('1', 'filter_photos гарчгаар', fn() => same(array_column(filter_photos($photos, 'рентген'), 'id'), [3]));
t('1', 'filter_photos салбараар', fn() => same(count(filter_photos($photos, 'зайсан')), 4));
t('1', 'filter_photos том үсэг, зай', fn() => same(array_column(filter_photos($photos, '  МАНАЙ   баг '), 'id'), [6]));
t('1', 'filter_photos шошгоор', fn() => same(array_column(filter_photos($photos, '', 'баг'), 'id'), [5, 6]));
t('1', 'filter_photos шошго + хайлт', fn() => same(array_column(filter_photos($photos, 'төв', 'эмчилгээ'), 'id'), [3, 5, 7]));
t('1', 'filter_photos олдохгүй', fn() => same(filter_photos($photos, 'zzz'), []));
t('1', 'filter_photos индексийг 0-ээс эхлүүлнэ', fn() => same(array_keys(filter_photos($photos, '', 'баг')), [0, 1]));
t('1', 'filter_photos оролтыг өөрчлөхгүй', function () use ($photos) {
    $copy = $photos;
    filter_photos($copy, 'үзлэг');
    return same($copy, $photos);
});
t('1', 'paginate эхний хуудас', fn() => same(paginate(range(1, 10), 1, 4)['items'], [1, 2, 3, 4]));
t('1', 'paginate сүүлийн хуудас', fn() => same(paginate(range(1, 10), 3, 4)['items'], [9, 10]));
t('1', 'paginate pages', fn() => same(paginate(range(1, 10), 1, 4)['pages'], 3));
t('1', 'paginate total', fn() => same(paginate(range(1, 10), 1, 4)['total'], 10));
t('1', 'paginate хэтэрсэн хуудас → сүүлийнх', fn() => same(paginate(range(1, 10), 99, 4)['page'], 3));
t('1', 'paginate 0 хуудас → 1', fn() => same(paginate(range(1, 10), 0, 4)['page'], 1));
t('1', 'paginate хоосон', fn() => same(paginate([], 1, 4), ['items' => [], 'page' => 1, 'pages' => 1, 'total' => 0, 'perPage' => 4]));
t('1', 'paginate per 0 → 1', fn() => same(paginate([1, 2], 1, 0)['pages'], 2));
t('1', 'paginate яг хуваагдана', fn() => same(paginate(range(1, 8), 2, 4)['items'], [5, 6, 7, 8]));
t('1', 'paginate assoc түлхүүрийг арилгана', fn() => same(paginate(['a' => 1, 'b' => 2], 1, 5)['items'], [1, 2]));
t('1', 'paginate perPage буцаана', fn() => same(paginate([1], 1, 6)['perPage'], 6));
t('1', 'mn_lower fallback-гүй ч ажиллана', fn() => same(mn_lower('ҮЖИН'), 'үжин'));

$ok = ['name' => 'Бат-Эрдэнэ', 'email' => 'bat@mail.mn', 'rating' => '5', 'message' => 'Үйлчилгээ маш сайн байлаа.'];
t('2', 'validate_submission зөв', fn() => same(validate_submission($ok)['valid'], true));
t('2', 'validate_submission errors хоосон', fn() => same(validate_submission($ok)['errors'], []));
t('2', 'validate_submission rating int болно', fn() => same(validate_submission($ok)['data']['rating'], 5));
t('2', 'нэр хоосон', fn() => same(isset(validate_submission(['name' => ''] + $ok)['errors']['name']), true));
t('2', 'нэр зөвхөн зай', fn() => same(isset(validate_submission(['name' => '   '] + $ok)['errors']['name']), true));
t('2', 'нэр 1 тэмдэгт', fn() => same(isset(validate_submission(['name' => 'Б'] + $ok)['errors']['name']), true));
t('2', 'нэр 51 тэмдэгт', fn() => same(isset(validate_submission(['name' => str_repeat('а', 51)] + $ok)['errors']['name']), true));
t('2', 'нэр 50 тэмдэгт зөв', fn() => same(isset(validate_submission(['name' => str_repeat('а', 50)] + $ok)['errors']['name']), false));
t('2', 'нэр тоотой', fn() => same(isset(validate_submission(['name' => 'Bat2'] + $ok)['errors']['name']), true));
t('2', 'нэр trim хийгдэнэ', fn() => same(validate_submission(['name' => '  Бат '] + $ok)['data']['name'], 'Бат'));
t('2', 'имэйл хоосон', fn() => same(isset(validate_submission(['email' => ''] + $ok)['errors']['email']), true));
t('2', 'имэйл @ байхгүй', fn() => same(isset(validate_submission(['email' => 'bat.mail.mn'] + $ok)['errors']['email']), true));
t('2', 'имэйл домэйнгүй', fn() => same(isset(validate_submission(['email' => 'bat@'] + $ok)['errors']['email']), true));
t('2', 'имэйл зайтай', fn() => same(isset(validate_submission(['email' => 'ba t@mail.mn'] + $ok)['errors']['email']), true));
t('2', 'rating байхгүй', fn() => same(isset(validate_submission(array_diff_key($ok, ['rating' => 1]))['errors']['rating']), true));
t('2', 'rating 0', fn() => same(isset(validate_submission(['rating' => '0'] + $ok)['errors']['rating']), true));
t('2', 'rating 6', fn() => same(isset(validate_submission(['rating' => '6'] + $ok)['errors']['rating']), true));
t('2', 'rating үсэг', fn() => same(isset(validate_submission(['rating' => 'abc'] + $ok)['errors']['rating']), true));
t('2', 'rating 1 зөв', fn() => same(isset(validate_submission(['rating' => '1'] + $ok)['errors']['rating']), false));
t('2', 'санал 9 тэмдэгт', fn() => same(isset(validate_submission(['message' => '123456789'] + $ok)['errors']['message']), true));
t('2', 'санал 10 тэмдэгт зөв', fn() => same(isset(validate_submission(['message' => '1234567890'] + $ok)['errors']['message']), false));
t('2', 'санал 501 тэмдэгт', fn() => same(isset(validate_submission(['message' => str_repeat('а', 501)] + $ok)['errors']['message']), true));
t('2', 'санал кирилл уртыг зөв тоолно', fn() => same(isset(validate_submission(['message' => str_repeat('ө', 10)] + $ok)['errors']['message']), false));
t('2', 'бүх талбар хоосон → 4 алдаа', fn() => same(count(validate_submission([])['errors']), 4));
t('2', 'массив оролт алдаа шидэхгүй', fn() => same(validate_submission(['name' => ['x'], 'email' => ['y']])['valid'], false));
t('2', 'sticky: data буцааж өгнө', fn() => same(validate_submission(['name' => 'Б'] + $ok)['data']['email'], 'bat@mail.mn'));
t('2', 'XSS: data-д escape хийгдээгүй түүхий утга хадгалагдана', fn() => same(validate_submission(['name' => '<b>Бат</b>'] + $ok)['data']['name'], '<b>Бат</b>'));
t('2', 'XSS: e() дараа нь аюулгүй', fn() => same(e(validate_submission(['name' => '<b>Бат</b>'] + $ok)['data']['name']), '&lt;b&gt;Бат&lt;/b&gt;'));
t('2', 'validate_photo зөв', fn() => same(validate_photo(['title' => 'Шинэ', 'place' => 'Төв'])['valid'], true));
t('2', 'validate_photo гарчиг богино', fn() => same(isset(validate_photo(['title' => 'Ш', 'place' => 'Төв'])['errors']['title']), true));
t('2', 'validate_photo салбаргүй', fn() => same(isset(validate_photo(['title' => 'Шинэ'])['errors']['place']), true));
t('2', 'validate_photo tags мөрөөс', fn() => same(validate_photo(['title' => 'Шинэ', 'place' => 'Төв', 'tags' => ' Баг, эмчилгээ ,баг,'])['data']['tags'], ['баг', 'эмчилгээ']));
t('2', 'validate_photo tags 5 хүртэл', fn() => same(count(validate_photo(['title' => 'Шинэ', 'place' => 'Төв', 'tags' => 'a,b,c,d,e,f,g'])['data']['tags']), 5));

t('3', 'list_photos нийт', fn() => same(list_photos(tmp_store())['total'], 8));
t('3', 'list_photos default 6 / хуудас', fn() => same(count(list_photos(tmp_store())['items']), 6));
t('3', 'list_photos 2-р хуудас', fn() => same(count(list_photos(tmp_store(), ['page' => '2'])['items']), 2));
t('3', 'list_photos pages', fn() => same(list_photos(tmp_store())['pages'], 2));
t('3', 'list_photos per', fn() => same(list_photos(tmp_store(), ['per' => '3'])['pages'], 3));
t('3', 'list_photos per хязгаар 50', fn() => same(list_photos(tmp_store(), ['per' => '999'])['perPage'], 50));
t('3', 'list_photos буруу page → 1', fn() => same(list_photos(tmp_store(), ['page' => 'abc'])['page'], 1));
t('3', 'list_photos q', fn() => same(list_photos(tmp_store(), ['q' => 'баг'])['total'], 1));
t('3', 'list_photos q зайтай, том үсгээр', fn() => same(list_photos(tmp_store(), ['q' => '  ЗАЙСАН '])['total'], 4));
t('3', 'list_photos үл мэдэх sort → гарчгаар', fn() => same(list_photos(tmp_store(), ['sort' => 'xyz'])['items'][0]['title'], 'Манай баг'));
t('3', 'list_photos хэтэрсэн page → сүүлийнх', fn() => same(list_photos(tmp_store(), ['page' => '9'])['page'], 2));
t('3', 'list_photos хоосон файл → tags []', function () { $f = tempnam(sys_get_temp_dir(), 'e'); file_put_contents($f, '[]'); return same(list_photos($f)['tags'], []); });
t('3', 'list_photos зураг бүр src-тэй', fn() => same(count(array_filter(list_photos(tmp_store())['items'], fn($p) => isset($p['src']))), 6));
t('3', 'list_photos tag', fn() => same(list_photos(tmp_store(), ['tag' => 'Кабинет'])['total'], 2));
t('3', 'list_photos монгол цагаан толгойгоор', fn() => same(array_column(list_photos(tmp_store(), ['per' => '8'])['items'], 'title'), ['Манай баг', 'Өнгөр цэвэрлэгээ', 'Рентген оношилгоо', 'Тоног төхөөрөмж', 'Үзлэг', 'Хүлээлгийн танхим', 'Эмчилгээний кабинет', 'Эмчилгээний төлөвлөгөө']));
t('3', 'list_photos likes-аар', fn() => same(array_column(list_photos(tmp_store(), ['sort' => 'likes', 'per' => '3'])['items'], 'id'), [6, 3, 1]));
t('3', 'list_photos tags жагсаалт', fn() => same(list_photos(tmp_store())['tags'], ['баг', 'кабинет', 'тоног төхөөрөмж', 'эмчилгээ']));
t('3', 'list_photos файл байхгүй', fn() => same(list_photos('/nonexistent/x.json')['total'], 0));
t('3', 'like_photo +1', fn() => same(like_photo(tmp_store(), 1), ['id' => 1, 'likes' => 13]));
t('3', 'like_photo хадгалагдана', function () {
    $f = tmp_store();
    like_photo($f, 2);
    like_photo($f, 2);
    return same(store_read($f)[1]['likes'], 10);
});
t('3', 'like_photo олдохгүй → null', fn() => same(like_photo(tmp_store(), 99), null));
t('3', 'like_photo бусдыг өөрчлөхгүй', function () {
    $f = tmp_store();
    like_photo($f, 1);
    return same(store_read($f)[1]['likes'], 8);
});
t('3', 'create_photo шинэ id', fn() => same(create_photo(tmp_store(), ['title' => 'Шинэ', 'place' => 'Төв'])['photo']['id'], 9));
t('3', 'create_photo src default', fn() => same(create_photo(tmp_store(), ['title' => 'Шинэ', 'place' => 'Төв'])['photo']['src'], 'img/photo1.jpg'));
t('3', 'create_photo tags норм болно', fn() => same(create_photo(tmp_store(), ['title' => 'Шинэ', 'place' => 'Төв', 'tags' => 'БАГ, баг'])['photo']['tags'], ['баг']));
t('3', 'create_photo likes 0', fn() => same(create_photo(tmp_store(), ['title' => 'Шинэ', 'place' => 'Төв'])['photo']['likes'], 0));
t('3', 'create_photo хадгалагдана', function () {
    $f = tmp_store();
    create_photo($f, ['title' => 'Шинэ', 'place' => 'Төв']);
    return same(count(store_read($f)), 9);
});
t('3', 'create_photo алдаатай → хадгалахгүй', function () {
    $f = tmp_store();
    $r = create_photo($f, ['title' => '']);
    return same([$r['ok'], count(store_read($f))], [false, 8]);
});
t('3', 'create_photo алдааны жагсаалт', fn() => same(array_keys(create_photo(tmp_store(), [])['errors']), ['title', 'place']));
t('3', 'create_photo XSS текст өөрчлөгдөхгүй хадгалагдана', fn() => same(create_photo(tmp_store(), ['title' => '<i>x</i>', 'place' => 'Төв'])['photo']['title'], '<i>x</i>'));
t('3', 'store JSON кирилл escape хийхгүй', function () {
    $f = tmp_store();
    like_photo($f, 1);
    return same(str_contains(file_get_contents($f), 'Эмчилгээний'), true);
});

$f = tmp_store();
t('4', 'cors зөвшөөрөгдсөн origin', fn() => same(cors_headers('http://localhost:3000')['Access-Control-Allow-Origin'], 'http://localhost:3000'));
t('4', 'cors зөвшөөрөгдөөгүй origin', fn() => same(isset(cors_headers('http://evil.example')['Access-Control-Allow-Origin']), false));
t('4', 'cors origin байхгүй', fn() => same(cors_headers(null), ['Vary' => 'Origin']));
t('4', 'cors Vary: Origin', fn() => same(cors_headers('http://localhost:8000')['Vary'], 'Origin'));
t('4', 'cors * ашиглахгүй', fn() => same(in_array('*', cors_headers('http://localhost:8000'), true), false));
t('4', 'GET /api/photos 200', fn() => same(route_api('GET', '/api/photos', [], null, $f)['status'], 200));
t('4', 'GET Content-Type JSON', fn() => same(route_api('GET', '/api/photos', [], null, $f)['headers']['Content-Type'], 'application/json; charset=utf-8'));
t('4', 'POST /api/photos 201', fn() => same(route_api('POST', '/api/photos', [], ['title' => 'Шинэ', 'place' => 'Төв'], tmp_store())['status'], 201));
t('4', 'POST Location header', fn() => same(route_api('POST', '/api/photos', [], ['title' => 'Шинэ', 'place' => 'Төв'], tmp_store())['headers']['Location'], '/api/photos/9'));
t('4', 'POST алдаатай 422', fn() => same(route_api('POST', '/api/photos', [], ['title' => ''], $f)['status'], 422));
t('4', 'POST биегүй 400', fn() => same(route_api('POST', '/api/photos', [], null, $f)['status'], 400));
t('4', 'POST like 200', fn() => same(route_api('POST', '/api/photos/1/like', [], null, tmp_store())['body']['likes'], 13));
t('4', 'POST like олдохгүй 404', fn() => same(route_api('POST', '/api/photos/99/like', [], null, $f)['status'], 404));
t('4', 'DELETE /api/photos 405', fn() => same(route_api('DELETE', '/api/photos', [], null, $f)['status'], 405));
t('4', '405 Allow header', fn() => same(route_api('PUT', '/api/photos', [], null, $f)['headers']['Allow'], 'GET, POST, OPTIONS'));
t('4', 'GET like 405 + Allow', fn() => same(route_api('GET', '/api/photos/1/like', [], null, $f)['headers']['Allow'], 'POST, OPTIONS'));
t('4', 'OPTIONS preflight 204', fn() => same(route_api('OPTIONS', '/api/photos', [], null, $f, 'http://localhost:3000')['status'], 204));
t('4', 'preflight body null', fn() => same(route_api('OPTIONS', '/api/photos', [], null, $f, 'http://localhost:3000')['body'], null));
t('4', 'preflight CORS headers', fn() => same(route_api('OPTIONS', '/api/photos/1/like', [], null, $f, 'http://localhost:3000')['headers']['Access-Control-Allow-Methods'], 'GET, POST, OPTIONS'));
t('4', 'үл мэдэх хаяг 404', fn() => same(route_api('GET', '/api/users', [], null, $f)['status'], 404));
t('4', 'method жижиг үсгээр ч ажиллана', fn() => same(route_api('get', '/api/photos/', [], null, $f)['status'], 200));

$groups = [];
foreach ($results as [$g, $name, $ok, $info]) {
    $groups[$g] ??= [0, 0];
    $groups[$g][1]++;
    if ($ok) {
        $groups[$g][0]++;
    } else {
        echo "  ✘ [$g] $name → $info\n";
    }
}
$names = ['1' => 'Цэвэр функцүүд', '2' => 'validate_submission', '3' => 'list/like/create', '4' => 'CORS, route_api'];
$total = 0;
$pass = 0;
foreach ($groups as $g => [$p, $n]) {
    echo "Даалгавар $g ({$names[$g]}): $p / $n\n";
    $total += $n;
    $pass += $p;
}
echo "Нийт: $pass / $total\n";
exit($pass === $total ? 0 : 1);
