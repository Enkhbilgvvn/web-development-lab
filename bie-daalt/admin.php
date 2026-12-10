<?php

declare(strict_types=1);

require_once __DIR__ . '/php/bootstrap.php';

$admin = require_admin();
$now = new DateTimeImmutable('now');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!csrf_valid()) {
        http_response_code(403);
        exit('Хүсэлт буруу байна.');
    }
    $action = (string) ($_POST['action'] ?? '');
    $id = input_int($_POST, 'id', 0, 0);
    $done = in_array($action, ['confirm', 'cancel', 'delete'], true) && change_booking(BOOKINGS_FILE, $id, $action, $admin, $now);
    $labels = ['confirm' => 'Захиалга баталгаажлаа.', 'cancel' => 'Захиалга цуцлагдлаа.', 'delete' => 'Захиалга устгагдлаа.'];
    flash_set($done ? 'success' : 'error', $done ? $labels[$action] : 'Үйлдлийг гүйцэтгэж чадсангүй.');
    redirect('admin.php' . (isset($_POST['status']) && $_POST['status'] !== '' ? '?status=' . rawurlencode((string) $_POST['status']) : ''));
}

$all = sort_bookings(store_read(BOOKINGS_FILE));
$users = store_read(USERS_FILE);
$filter = input_string($_GET, 'status', '', 20);
$filter = in_array($filter, ['pending', 'confirmed', 'cancelled'], true) ? $filter : '';
$shown = $filter === '' ? $all : array_values(array_filter($all, fn($b) => $b['status'] === $filter));

$count = fn(string $s) => count(array_filter($all, fn($b) => $b['status'] === $s));
$patients = count(array_filter($users, fn($u) => $u['role'] === 'user'));

page_start('Админ', $admin);
?>
<main class="section account">
    <h1 class="section__title">Админ самбар</h1>

    <ul class="admin-stats" aria-label="Дүн">
        <li class="admin-stats__item"><span class="admin-stats__number"><?= count($all) ?></span> нийт захиалга</li>
        <li class="admin-stats__item"><span class="admin-stats__number"><?= $count('pending') ?></span> хүлээгдэж буй</li>
        <li class="admin-stats__item"><span class="admin-stats__number"><?= $count('confirmed') ?></span> баталгаажсан</li>
        <li class="admin-stats__item"><span class="admin-stats__number"><?= $patients ?></span> хэрэглэгч</li>
    </ul>

    <h2 class="account__subtitle">Захиалгууд</h2>
    <nav class="filters" aria-label="Төлөвөөр шүүх">
        <a class="filters__link<?= $filter === '' ? ' is-active' : '' ?>" href="admin.php">Бүгд</a>
        <a class="filters__link<?= $filter === 'pending' ? ' is-active' : '' ?>" href="admin.php?status=pending">Хүлээгдэж буй</a>
        <a class="filters__link<?= $filter === 'confirmed' ? ' is-active' : '' ?>" href="admin.php?status=confirmed">Баталгаажсан</a>
        <a class="filters__link<?= $filter === 'cancelled' ? ' is-active' : '' ?>" href="admin.php?status=cancelled">Цуцлагдсан</a>
    </nav>

    <?php if ($shown === []): ?>
        <p>Захиалга олдсонгүй.</p>
    <?php else: ?>
        <div class="table-wrap">
            <table class="table">
                <thead>
                    <tr><th>№</th><th>Өдөр</th><th>Цаг</th><th>Нэр</th><th>Утас</th><th>Үйлчилгээ</th><th>Төлөв</th><th>Үйлдэл</th></tr>
                </thead>
                <tbody>
                <?php foreach ($shown as $b): ?>
                    <tr>
                        <td><?= e($b['id']) ?></td>
                        <td><?= e($b['date']) ?></td>
                        <td><?= e($b['time']) ?></td>
                        <td><?= e($b['name']) ?></td>
                        <td><?= e($b['phone']) ?></td>
                        <td><?= e($b['service']) ?></td>
                        <td><?= status_badge($b['status']) ?></td>
                        <td>
                            <form method="post" action="admin.php" class="row-actions">
                                <?= csrf_field() ?>
                                <input type="hidden" name="id" value="<?= e($b['id']) ?>">
                                <input type="hidden" name="status" value="<?= e($filter) ?>">
                                <?php if ($b['status'] === 'pending'): ?>
                                    <button type="submit" name="action" value="confirm" class="button-small">Батлах</button>
                                <?php endif; ?>
                                <?php if ($b['status'] !== 'cancelled'): ?>
                                    <button type="submit" name="action" value="cancel" class="button-small button-small--danger">Цуцлах</button>
                                <?php endif; ?>
                                <button type="submit" name="action" value="delete" class="button-small button-small--danger" onclick="return confirm('Захиалгыг бүр мөсөн устгах уу?')">Устгах</button>
                            </form>
                        </td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>

    <h2 class="account__subtitle">Хэрэглэгчид</h2>
    <div class="table-wrap">
        <table class="table">
            <thead>
                <tr><th>№</th><th>Нэр</th><th>Имэйл</th><th>Утас</th><th>Эрх</th></tr>
            </thead>
            <tbody>
            <?php foreach ($users as $u): ?>
                <tr>
                    <td><?= e($u['id']) ?></td>
                    <td><?= e($u['name']) ?></td>
                    <td><?= e($u['email']) ?></td>
                    <td><?= e($u['phone']) ?></td>
                    <td><?= $u['role'] === 'admin' ? 'Админ' : 'Хэрэглэгч' ?></td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</main>
<?php page_end();
