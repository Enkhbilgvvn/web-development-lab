<?php

declare(strict_types=1);

$base = rtrim($argv[1] ?? 'http://localhost:8000', '/');

function http(string $method, string $url, ?string $body = null, array $headers = []): array
{
    $lines = array_map(fn($k, $v) => "$k: $v", array_keys($headers), $headers);
    if ($body !== null) {
        $lines[] = 'Content-Type: application/json';
    }
    $ctx = stream_context_create(['http' => [
        'method' => $method,
        'header' => implode("\r\n", $lines),
        'content' => $body ?? '',
        'ignore_errors' => true,
        'follow_location' => 0,
        'timeout' => 5,
    ]]);
    $content = @file_get_contents($url, false, $ctx);
    $raw = $http_response_header ?? [];
    preg_match('/\s(\d{3})\s/', $raw[0] ?? '', $m);
    $h = [];
    foreach (array_slice($raw, 1) as $line) {
        [$k, $v] = array_map('trim', explode(':', $line, 2)) + [1 => ''];
        $h[strtolower($k)] = $v;
    }
    return ['status' => (int) ($m[1] ?? 0), 'headers' => $h, 'body' => $content === false ? '' : $content];
}

$tests = [];
$check = function (string $name, bool $ok, string $info = '') use (&$tests) {
    $tests[] = [$name, $ok, $info];
};

$r = http('GET', "$base/");
$check('GET / → index.html 200', $r['status'] === 200 && str_contains($r['body'], 'Зургийн цомог'));

$r = http('GET', "$base/api/photos");
$j = json_decode($r['body'], true);
$check('GET /api/photos → 200 JSON', $r['status'] === 200 && is_array($j['items'] ?? null), (string) $r['status']);
$check('Content-Type application/json', str_starts_with($r['headers']['content-type'] ?? '', 'application/json'));

$r = http('GET', "$base/api/photos?q=" . urlencode('рентген'));
$check('GET ?q=рентген → 1 зураг', (json_decode($r['body'], true)['total'] ?? -1) === 1);

$r = http('GET', "$base/api/photos?per=3&page=2");
$j = json_decode($r['body'], true);
$check('GET ?per=3&page=2 хуудаслалт', ($j['page'] ?? 0) === 2 && count($j['items'] ?? []) === 3);

$before = json_decode(http('GET', "$base/api/photos?q=" . urlencode('үзлэг'))['body'], true)['items'][0]['likes'] ?? -1;
$r = http('POST', "$base/api/photos/2/like");
$check('POST like → 200, +1', $r['status'] === 200 && (json_decode($r['body'], true)['likes'] ?? 0) === $before + 1);

$r = http('POST', "$base/api/photos/999/like");
$check('POST like олдохгүй → 404', $r['status'] === 404);

$r = http('POST', "$base/api/photos", json_encode(['title' => 'HTTP тест', 'place' => 'Төв салбар', 'tags' => 'тест']));
$check('POST /api/photos → 201 + Location', $r['status'] === 201 && isset($r['headers']['location']), (string) $r['status']);

$r = http('POST', "$base/api/photos", json_encode(['title' => '']));
$check('POST алдаатай → 422 errors', $r['status'] === 422 && isset(json_decode($r['body'], true)['errors']['title']));

$r = http('DELETE', "$base/api/photos");
$check('DELETE → 405 + Allow', $r['status'] === 405 && ($r['headers']['allow'] ?? '') === 'GET, POST, OPTIONS');

$r = http('OPTIONS', "$base/api/photos", null, ['Origin' => 'http://localhost:3000', 'Access-Control-Request-Method' => 'POST']);
$check('OPTIONS preflight → 204 + CORS', $r['status'] === 204 && ($r['headers']['access-control-allow-origin'] ?? '') === 'http://localhost:3000');

$r = http('GET', "$base/api/photos", null, ['Origin' => 'http://evil.example']);
$check('Зөвшөөрөгдөөгүй origin → ACAO header байхгүй', !isset($r['headers']['access-control-allow-origin']));

$r = http('POST', "$base/submit.php", http_build_query(['name' => '<script>x</script>', 'email' => 'bad', 'rating' => '9', 'message' => 'богино']), ['Content-Type' => 'application/x-www-form-urlencoded']);
$check('submit.php алдаатай → sticky + escape', $r['status'] === 200 && str_contains($r['body'], '&lt;script&gt;x&lt;/script&gt;') && !str_contains($r['body'], '<script>x'));

$r = http('POST', "$base/submit.php", http_build_query(['name' => 'Бат', 'email' => 'bat@mail.mn', 'rating' => '5', 'message' => 'Маш сайхан үйлчилгээ.']), ['Content-Type' => 'application/x-www-form-urlencoded']);
$check('submit.php зөв → 303 PRG redirect', $r['status'] === 303 && ($r['headers']['location'] ?? '') === '/submit.php');

$pass = 0;
foreach ($tests as [$name, $ok, $info]) {
    echo ($ok ? '  ✔ ' : '  ✘ ') . $name . ($ok || $info === '' ? '' : " → $info") . "\n";
    $pass += $ok ? 1 : 0;
}
echo "HTTP тест: $pass / " . count($tests) . "\n";
exit($pass === count($tests) ? 0 : 1);
