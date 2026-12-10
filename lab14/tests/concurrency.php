<?php

declare(strict_types=1);

require_once __DIR__ . '/../php/store.php';

$workers = (int) ($argv[1] ?? 8);
$perWorker = (int) ($argv[2] ?? 50);
$expected = $workers * $perWorker;

function run_experiment(bool $lock, int $workers, int $perWorker): array
{
    $file = tempnam(sys_get_temp_dir(), 'like');
    file_put_contents($file, json_encode([['id' => 1, 'title' => 'x', 'place' => 'y', 'tags' => [], 'likes' => 0]]));

    $start = microtime(true);
    $procs = [];
    for ($i = 0; $i < $workers; $i++) {
        $cmd = [PHP_BINARY, __DIR__ . '/like_worker.php', $file, '1', (string) $perWorker, $lock ? '1' : '0'];
        $procs[] = proc_open($cmd, [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
    }
    foreach ($procs as $p) {
        proc_close($p);
    }
    $ms = (int) round((microtime(true) - $start) * 1000);

    $data = json_decode((string) file_get_contents($file), true);
    $likes = !is_array($data) ? 'файл эвдэрсэн' : (isset($data[0]) ? $data[0]['likes'] : 'бичлэг устсан');
    unlink($file);
    return [$likes, $ms];
}

echo "$workers процесс × $perWorker like = хүлээгдэж буй $expected\n\n";
foreach ([false, true] as $lock) {
    [$likes, $ms] = run_experiment($lock, $workers, $perWorker);
    $lost = is_int($likes) ? $expected - $likes : '?';
    printf("%-14s like: %-14s алдагдсан: %-6s хугацаа: %d мс\n", $lock ? 'flock-тэй' : 'flock-гүй', (string) $likes, (string) $lost, $ms);
}
