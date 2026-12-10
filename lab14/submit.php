<?php

declare(strict_types=1);

require_once __DIR__ . '/php/validation.php';
require_once __DIR__ . '/php/store.php';

session_start();

$result = ['data' => ['name' => '', 'email' => '', 'rating' => 0, 'message' => ''], 'errors' => []];

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $result = validate_submission($_POST);
    if ($result['valid']) {
        store_update(__DIR__ . '/data/submissions.json', function (array $all) use ($result): array {
            $all[] = $result['data'] + ['created' => date('c')];
            return [$all, null];
        });
        $_SESSION['flash'] = 'Баярлалаа, ' . $result['data']['name'] . '! Таны санал хүлээн авлаа.';
        header('Location: /submit.php', true, 303);
        exit;
    }
}

$flash = $_SESSION['flash'] ?? null;
unset($_SESSION['flash']);
$data = $result['data'];
$errors = $result['errors'];

function field_error(array $errors, string $key): string
{
    return isset($errors[$key]) ? '<p class="error" id="' . e($key) . '-error">' . e($errors[$key]) . '</p>' : '';
}

function invalid_attr(array $errors, string $key): string
{
    return isset($errors[$key]) ? ' aria-invalid="true" aria-describedby="' . e($key) . '-error"' : '';
}
?>
<!DOCTYPE html>
<html lang="mn">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" href="data:,">
    <title>Лаб 14 | Санал хүсэлт (PHP)</title>
    <link rel="stylesheet" href="/style.css">
</head>
<body>
    <header class="site-header">
        <a href="/" class="logo">Инээмсэглэл</a>
        <nav aria-label="Үндсэн цэс"><a href="/">Цомог</a><a href="/submit.php" aria-current="page">Санал хүсэлт</a></nav>
    </header>
    <main class="container narrow">
        <section class="panel">
            <h1>Санал хүсэлт</h1>
            <?php if ($flash !== null): ?>
                <p class="flash" role="status"><?= e($flash) ?></p>
            <?php endif; ?>
            <?php if ($errors !== []): ?>
                <p class="error-summary" role="alert">Алдаатай <?= count($errors) ?> талбарыг засна уу.</p>
            <?php endif; ?>

            <form method="post" action="/submit.php" novalidate>
                <div class="field">
                    <label for="name">Нэр</label>
                    <input type="text" id="name" name="name" value="<?= e($data['name']) ?>"<?= invalid_attr($errors, 'name') ?>>
                    <?= field_error($errors, 'name') ?>
                </div>
                <div class="field">
                    <label for="email">Имэйл</label>
                    <input type="email" id="email" name="email" value="<?= e($data['email']) ?>"<?= invalid_attr($errors, 'email') ?>>
                    <?= field_error($errors, 'email') ?>
                </div>
                <div class="field">
                    <label for="rating">Үнэлгээ</label>
                    <select id="rating" name="rating"<?= invalid_attr($errors, 'rating') ?>>
                        <option value="">-- Сонгоно уу --</option>
                        <?php for ($i = 5; $i >= 1; $i--): ?>
                            <option value="<?= $i ?>"<?= $data['rating'] === $i ? ' selected' : '' ?>><?= str_repeat('★', $i) ?> (<?= $i ?>)</option>
                        <?php endfor; ?>
                    </select>
                    <?= field_error($errors, 'rating') ?>
                </div>
                <div class="field">
                    <label for="message">Санал</label>
                    <textarea id="message" name="message" rows="5"<?= invalid_attr($errors, 'message') ?>><?= e($data['message']) ?></textarea>
                    <?= field_error($errors, 'message') ?>
                </div>
                <button type="submit">Илгээх</button>
            </form>
        </section>
    </main>
</body>
</html>
