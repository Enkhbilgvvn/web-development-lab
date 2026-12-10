<?php

declare(strict_types=1);

require_once __DIR__ . '/php/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST' && csrf_valid()) {
    logout_user();
}
redirect('index.html');
