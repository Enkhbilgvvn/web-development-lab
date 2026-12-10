<?php

declare(strict_types=1);

require_once __DIR__ . '/php/api.php';

$dataFile = __DIR__ . '/data/photos.json';
if (!is_file($dataFile)) {
    copy(__DIR__ . '/data/photos.seed.json', $dataFile);
}

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

if (str_starts_with($path, '/api/')) {
    $raw = file_get_contents('php://input');
    $body = $raw === '' ? null : json_decode($raw, true);
    send_response(route_api(
        $_SERVER['REQUEST_METHOD'] ?? 'GET',
        $path,
        $_GET,
        is_array($body) ? $body : null,
        $dataFile,
        $_SERVER['HTTP_ORIGIN'] ?? null
    ));
    return true;
}

if ($path === '/submit' || $path === '/submit.php') {
    require __DIR__ . '/submit.php';
    return true;
}

$file = realpath(__DIR__ . '/public' . ($path === '/' ? '/index.html' : $path));
$public = realpath(__DIR__ . '/public');
if ($file === false || !str_starts_with($file, $public . DIRECTORY_SEPARATOR) || !is_file($file)) {
    http_response_code(404);
    echo 'Олдсонгүй';
    return true;
}

$types = ['html' => 'text/html; charset=utf-8', 'css' => 'text/css', 'js' => 'text/javascript', 'jpg' => 'image/jpeg', 'png' => 'image/png'];
header('Content-Type: ' . ($types[pathinfo($file, PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
readfile($file);
return true;
