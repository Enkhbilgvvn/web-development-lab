<?php

declare(strict_types=1);

require_once __DIR__ . '/php/bootstrap.php';

$user = require_login();
if ($user['role'] === 'admin') {
    redirect('admin.php');
}
$now = new DateTimeImmutable('now');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!csrf_valid()) {
        http_response_code(403);
        exit('Хүсэлт буруу байна.');
    }
    $id = input_int($_POST, 'id', 0, 0);
    $done = ($_POST['action'] ?? '') === 'cancel' && change_booking(BOOKINGS_FILE, $id, 'cancel', $user, $now);
    flash_set($done ? 'success' : 'error', $done ? 'Захиалга цуцлагдлаа.' : 'Захиалгыг цуцлах боломжгүй байна.');
    redirect('account.php');
}

$mine = array_values(array_filter(
    sort_bookings(store_read(BOOKINGS_FILE)),
    fn($b) => ($b['user_id'] ?? 0) === $user['id'],
));

page_start('Миний хуудас', $user);
?>
<main class="section account">
    <h1 class="section__title">Сайн байна уу, <?= e($user['name']) ?></h1>
    <p class="account__meta"><?= e($user['email']) ?> · <?= e($user['phone']) ?></p>

    <h2 class="account__subtitle">Миний захиалгууд</h2>
    <?php if ($mine === []): ?>
        <p>Одоогоор захиалга байхгүй байна.</p>
        <a class="button button--primary" href="index.html#appointment">Цаг авах</a>
    <?php else: ?>
        <div class="table-wrap">
            <table class="table">
                <thead>
                    <tr><th>№</th><th>Өдөр</th><th>Цаг</th><th>Үйлчилгээ</th><th>Төлөв</th><th></th></tr>
                </thead>
                <tbody>
                <?php foreach ($mine as $b): ?>
                    <tr>
                        <td><?= e($b['id']) ?></td>
                        <td><?= e($b['date']) ?></td>
                        <td><?= e($b['time']) ?></td>
                        <td><?= e($b['service']) ?></td>
                        <td><?= status_badge($b['status']) ?></td>
                        <td>
                            <?php if ($b['status'] !== 'cancelled'): ?>
                                <form method="post" action="account.php">
                                    <?= csrf_field() ?>
                                    <input type="hidden" name="id" value="<?= e($b['id']) ?>">
                                    <button type="submit" name="action" value="cancel" class="button-small button-small--danger">Цуцлах</button>
                                </form>
                            <?php endif; ?>
                        </td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</main>
<?php page_end();
