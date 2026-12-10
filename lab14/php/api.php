<?php

declare(strict_types=1);

require_once __DIR__ . '/store.php';

const ALLOWED_ORIGINS = ['http://localhost:3000', 'http://localhost:8000', 'http://127.0.0.1:8000'];

function cors_headers(?string $origin, array $allowed = ALLOWED_ORIGINS): array
{
    if ($origin === null || !in_array($origin, $allowed, true)) {
        return ['Vary' => 'Origin'];
    }
    return [
        'Access-Control-Allow-Origin' => $origin,
        'Access-Control-Allow-Methods' => 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers' => 'Content-Type',
        'Access-Control-Max-Age' => '600',
        'Vary' => 'Origin',
    ];
}

function json_response(int $status, ?array $body, array $headers = []): array
{
    return ['status' => $status, 'headers' => $headers + ['Content-Type' => 'application/json; charset=utf-8'], 'body' => $body];
}

function route_api(string $method, string $path, array $query, ?array $body, string $file, ?string $origin = null): array
{
    $cors = cors_headers($origin);
    $method = strtoupper($method);
    $path = '/' . trim($path, '/');

    $routes = [
        ['#^/api/photos$#', ['GET', 'POST']],
        ['#^/api/photos/(\d+)/like$#', ['POST']],
    ];

    foreach ($routes as [$pattern, $methods]) {
        if (preg_match($pattern, $path, $m) !== 1) {
            continue;
        }
        $allow = implode(', ', array_merge($methods, ['OPTIONS']));

        if ($method === 'OPTIONS') {
            return ['status' => 204, 'headers' => $cors + ['Allow' => $allow], 'body' => null];
        }
        if (!in_array($method, $methods, true)) {
            return json_response(405, ['error' => 'Энэ хаягт ' . $method . ' хүсэлт зөвшөөрөгдөөгүй'], $cors + ['Allow' => $allow]);
        }

        if (isset($m[1])) {
            $result = like_photo($file, (int) $m[1]);
            return $result === null
                ? json_response(404, ['error' => 'Зураг олдсонгүй'], $cors)
                : json_response(200, $result, $cors);
        }
        if ($method === 'GET') {
            return json_response(200, list_photos($file, $query), $cors);
        }
        if ($body === null) {
            return json_response(400, ['error' => 'JSON бие буруу байна'], $cors);
        }
        $created = create_photo($file, $body);
        return $created['ok']
            ? json_response(201, $created['photo'], $cors + ['Location' => '/api/photos/' . $created['photo']['id']])
            : json_response(422, ['errors' => $created['errors']], $cors);
    }

    return json_response(404, ['error' => 'Хаяг олдсонгүй'], $cors);
}

function send_response(array $response): void
{
    http_response_code($response['status']);
    foreach ($response['headers'] as $name => $value) {
        header($name . ': ' . $value);
    }
    if ($response['body'] !== null) {
        echo json_encode($response['body'], JSON_UNESCAPED_UNICODE);
    }
}
