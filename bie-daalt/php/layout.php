<?php

declare(strict_types=1);

function page_start(string $title, ?array $user = null): void
{
    $flash = flash_get();
    echo '<!DOCTYPE html><html lang="mn"><head><meta charset="UTF-8">';
    echo '<meta name="viewport" content="width=device-width, initial-scale=1.0">';
    echo '<link rel="icon" href="data:,">';
    echo '<title>' . e($title) . ' | Инээмсэглэл</title>';
    echo '<link rel="stylesheet" href="css/style.css">';
    echo '<script src="js/theme-init.js"></script></head><body>';
    echo '<header class="topbar"><a class="topbar__logo" href="index.html">Инээмсэглэл</a><nav class="topbar__nav" aria-label="Хэрэглэгчийн цэс">';
    echo '<a class="topbar__link" href="index.html">Нүүр</a>';
    if ($user === null) {
        echo '<a class="topbar__link" href="login.php">Нэвтрэх</a><a class="topbar__link" href="register.php">Бүртгүүлэх</a>';
    } else {
        $home = $user['role'] === 'admin' ? 'admin.php' : 'account.php';
        $label = $user['role'] === 'admin' ? 'Админ' : 'Миний хуудас';
        echo '<a class="topbar__link" href="' . $home . '">' . $label . '</a>';
        echo '<span class="topbar__user">' . e($user['name']) . '</span>';
        echo '<form method="post" action="logout.php" class="topbar__form"><input type="hidden" name="csrf" value="' . e(csrf_token()) . '"><button type="submit" class="topbar__link topbar__link--button">Гарах</button></form>';
    }
    echo '</nav></header>';
    if ($flash !== null) {
        echo '<p class="alert alert--' . e($flash['type']) . '" role="status">' . e($flash['message']) . '</p>';
    }
}

function page_end(): void
{
    echo '</body></html>';
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}

function field_error(array $errors, string $key): string
{
    return isset($errors[$key]) ? '<p class="form__error">' . e($errors[$key]) . '</p>' : '';
}

function status_badge(string $status): string
{
    return '<span class="status status--' . e($status) . '">' . e(booking_status_label($status)) . '</span>';
}
