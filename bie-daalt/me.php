<?php

declare(strict_types=1);

require_once __DIR__ . '/php/bootstrap.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$user = current_user();
echo json_encode($user === null
    ? ['loggedIn' => false]
    : ['loggedIn' => true, 'name' => $user['name'], 'phone' => $user['phone'], 'role' => $user['role'], 'csrf' => csrf_token()], JSON_UNESCAPED_UNICODE);
