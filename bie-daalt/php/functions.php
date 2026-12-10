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
