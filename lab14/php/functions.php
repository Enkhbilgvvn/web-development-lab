<?php

declare(strict_types=1);

function e(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function mn_lower(string $text): string
{
    if (function_exists('mb_strtolower')) {
        return mb_strtolower($text, 'UTF-8');
    }
    $upper = ['А','Б','В','Г','Д','Е','Ё','Ж','З','И','Й','К','Л','М','Н','О','Ө','П','Р','С','Т','У','Ү','Ф','Х','Ц','Ч','Ш','Щ','Ъ','Ы','Ь','Э','Ю','Я'];
    $lower = ['а','б','в','г','д','е','ё','ж','з','и','й','к','л','м','н','о','ө','п','р','с','т','у','ү','ф','х','ц','ч','ш','щ','ъ','ы','ь','э','ю','я'];
    return strtr(strtolower($text), array_combine($upper, $lower));
}

function input_string(array $source, string $key, string $default = '', int $maxLength = 1000): string
{
    if (!array_key_exists($key, $source) || !is_scalar($source[$key])) {
        return $default;
    }
    $value = trim((string) $source[$key]);
    if (preg_match('/^.{0,' . $maxLength . '}/us', $value, $m) === 1) {
        $value = $m[0];
    }
    return $value;
}

function input_int(array $source, string $key, int $default, int $min = PHP_INT_MIN, int $max = PHP_INT_MAX): int
{
    if (!array_key_exists($key, $source) || !is_scalar($source[$key])) {
        return $default;
    }
    $value = filter_var(trim((string) $source[$key]), FILTER_VALIDATE_INT);
    if ($value === false) {
        return $default;
    }
    return max($min, min($max, $value));
}

function norm_text(string $text): string
{
    $text = preg_replace('/\s+/u', ' ', trim($text)) ?? '';
    return mn_lower($text);
}

const MN_ALPHABET = 'абвгдеёжзийклмноөпрстуүфхцчшщъыьэюя';

function mn_rank(string $char): int
{
    static $ranks = null;
    if ($ranks === null) {
        $ranks = array_flip(preg_split('//u', MN_ALPHABET, -1, PREG_SPLIT_NO_EMPTY));
    }
    return isset($ranks[$char]) ? 1000 + $ranks[$char] : mb_ord_safe($char);
}

function mb_ord_safe(string $char): int
{
    if (function_exists('mb_ord')) {
        return (int) mb_ord($char, 'UTF-8');
    }
    $code = unpack('N', iconv('UTF-8', 'UCS-4BE', $char) ?: "\0\0\0\0");
    return (int) ($code[1] ?? 0);
}

function mn_compare(string $a, string $b): int
{
    $x = preg_split('//u', norm_text($a), -1, PREG_SPLIT_NO_EMPTY);
    $y = preg_split('//u', norm_text($b), -1, PREG_SPLIT_NO_EMPTY);
    $n = min(count($x), count($y));
    for ($i = 0; $i < $n; $i++) {
        $diff = mn_rank($x[$i]) <=> mn_rank($y[$i]);
        if ($diff !== 0) {
            return $diff;
        }
    }
    return count($x) <=> count($y);
}

function filter_photos(array $photos, string $query = '', string $tag = ''): array
{
    $q = norm_text($query);
    $result = array_filter($photos, function (array $photo) use ($q, $tag): bool {
        if ($tag !== '' && !in_array($tag, $photo['tags'] ?? [], true)) {
            return false;
        }
        if ($q === '') {
            return true;
        }
        $haystack = norm_text(($photo['title'] ?? '') . ' ' . ($photo['place'] ?? ''));
        return str_contains($haystack, $q);
    });
    return array_values($result);
}

function paginate(array $items, int $page, int $perPage): array
{
    $perPage = max(1, $perPage);
    $total = count($items);
    $pages = max(1, (int) ceil($total / $perPage));
    $page = max(1, min($pages, $page));
    return [
        'items' => array_slice(array_values($items), ($page - 1) * $perPage, $perPage),
        'page' => $page,
        'pages' => $pages,
        'total' => $total,
        'perPage' => $perPage,
    ];
}
