<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    exit('Зөвхөн терминалаас ажиллуулна.');
}

require_once __DIR__ . '/../php/auth.php';

[$script, $email, $password] = $argv + [null, null, null];
$name = $argv[3] ?? 'Админ';

if ($email === null || $password === null) {
    exit("Хэрэглээ: php tools/create-admin.php <имэйл> <нууц үг> [нэр]\n");
}

$check = validate_registration(['name' => $name, 'email' => $email, 'phone' => '70001234', 'password' => $password, 'password2' => $password], store_read(USERS_FILE));
if (!$check['valid']) {
    exit('Алдаа: ' . implode(' ', $check['errors']) . "\n");
}

$user = create_user(USERS_FILE, $check['data'], 'admin');
echo $user === null ? "Энэ имэйл бүртгэлтэй байна.\n" : "Админ үүслээ: {$user['email']}\n";
