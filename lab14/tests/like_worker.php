<?php

declare(strict_types=1);

require_once __DIR__ . '/../php/store.php';

[$_, $file, $id, $times, $lock] = $argv;
for ($i = 0; $i < (int) $times; $i++) {
    like_photo($file, (int) $id, $lock === '1');
}
