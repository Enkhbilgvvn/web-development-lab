<?php

declare(strict_types=1);

require_once __DIR__ . '/functions.php';

function text_length(string $text): int
{
    return function_exists('mb_strlen') ? mb_strlen($text, 'UTF-8') : count(preg_split('//u', $text, -1, PREG_SPLIT_NO_EMPTY));
}

function validate_submission(array $input): array
{
    $data = [
        'name' => input_string($input, 'name', '', 100),
        'email' => input_string($input, 'email', '', 200),
        'rating' => input_int($input, 'rating', 0),
        'message' => input_string($input, 'message', '', 1000),
    ];
    $errors = [];

    $nameLength = text_length($data['name']);
    if ($data['name'] === '') {
        $errors['name'] = 'Нэрээ оруулна уу.';
    } elseif ($nameLength < 2 || $nameLength > 50) {
        $errors['name'] = 'Нэр 2–50 тэмдэгт байна.';
    } elseif (preg_match('/\d/u', $data['name'])) {
        $errors['name'] = 'Нэрэнд тоо орох ёсгүй.';
    }

    if ($data['email'] === '') {
        $errors['email'] = 'Имэйлээ оруулна уу.';
    } elseif (filter_var($data['email'], FILTER_VALIDATE_EMAIL) === false) {
        $errors['email'] = 'Имэйлийн хэлбэр буруу байна.';
    }

    if ($data['rating'] < 1 || $data['rating'] > 5) {
        $errors['rating'] = 'Үнэлгээ 1–5 байна.';
    }

    $messageLength = text_length($data['message']);
    if ($messageLength < 10 || $messageLength > 500) {
        $errors['message'] = 'Санал 10–500 тэмдэгт байна.';
    }

    return ['data' => $data, 'errors' => $errors, 'valid' => $errors === []];
}

function validate_photo(array $input): array
{
    $tags = $input['tags'] ?? [];
    if (is_string($tags)) {
        $tags = explode(',', $tags);
    }
    if (!is_array($tags)) {
        $tags = [];
    }
    $tags = array_values(array_unique(array_filter(array_map(
        fn($t) => is_scalar($t) ? norm_text((string) $t) : '',
        $tags
    ), fn($t) => $t !== '')));

    $data = [
        'title' => input_string($input, 'title', '', 100),
        'place' => input_string($input, 'place', '', 100),
        'tags' => array_slice($tags, 0, 5),
    ];
    $errors = [];
    $titleLength = text_length($data['title']);
    if ($titleLength < 2 || $titleLength > 60) {
        $errors['title'] = 'Гарчиг 2–60 тэмдэгт байна.';
    }
    $placeLength = text_length($data['place']);
    if ($placeLength < 2 || $placeLength > 60) {
        $errors['place'] = 'Салбар 2–60 тэмдэгт байна.';
    }
    return ['data' => $data, 'errors' => $errors, 'valid' => $errors === []];
}
