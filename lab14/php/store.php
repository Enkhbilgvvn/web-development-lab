<?php

declare(strict_types=1);

require_once __DIR__ . '/functions.php';
require_once __DIR__ . '/validation.php';

function store_read(string $file): array
{
    if (!is_file($file)) {
        return [];
    }
    $fp = fopen($file, 'r');
    if ($fp === false) {
        return [];
    }
    flock($fp, LOCK_SH);
    $json = stream_get_contents($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    $data = json_decode($json ?: '[]', true);
    return is_array($data) ? $data : [];
}

function store_update(string $file, callable $change, bool $lock = true): mixed
{
    $fp = fopen($file, 'c+');
    if ($fp === false) {
        throw new RuntimeException('Өгөгдлийн файлыг нээж чадсангүй');
    }
    if ($lock) {
        flock($fp, LOCK_EX);
    }
    $json = stream_get_contents($fp);
    $data = json_decode($json ?: '[]', true);
    $data = is_array($data) ? $data : [];

    [$data, $result] = $change($data);

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    fflush($fp);
    if ($lock) {
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return $result;
}

function list_photos(string $file, array $query = []): array
{
    $photos = store_read($file);
    $q = input_string($query, 'q', '', 100);
    $tag = norm_text(input_string($query, 'tag', '', 50));
    $sort = input_string($query, 'sort', 'title', 10);
    $page = input_int($query, 'page', 1, 1);
    $per = input_int($query, 'per', 6, 1, 50);

    $list = filter_photos($photos, $q, $tag);
    if ($sort === 'likes') {
        usort($list, fn($a, $b) => ($b['likes'] <=> $a['likes']) ?: mn_compare($a['title'], $b['title']));
    } else {
        usort($list, fn($a, $b) => mn_compare($a['title'], $b['title']));
    }

    $tags = array_values(array_unique(array_merge(...array_map(fn($p) => $p['tags'] ?? [], $photos ?: [[]]))));
    usort($tags, 'mn_compare');

    return paginate($list, $page, $per) + ['tags' => $tags];
}

function like_photo(string $file, int $id, bool $lock = true): ?array
{
    return store_update($file, function (array $photos) use ($id): array {
        foreach ($photos as $i => $photo) {
            if ($photo['id'] === $id) {
                $photos[$i]['likes'] = ($photo['likes'] ?? 0) + 1;
                return [$photos, ['id' => $id, 'likes' => $photos[$i]['likes']]];
            }
        }
        return [$photos, null];
    }, $lock);
}

function create_photo(string $file, array $input): array
{
    $check = validate_photo($input);
    if (!$check['valid']) {
        return ['ok' => false, 'errors' => $check['errors']];
    }
    $photo = store_update($file, function (array $photos) use ($check): array {
        $maxId = array_reduce($photos, fn($max, $p) => max($max, $p['id']), 0);
        $photo = $check['data'] + ['id' => $maxId + 1, 'likes' => 0, 'src' => 'img/photo1.jpg'];
        $photo = ['id' => $photo['id']] + $photo;
        $photos[] = $photo;
        return [$photos, $photo];
    });
    return ['ok' => true, 'photo' => $photo];
}
