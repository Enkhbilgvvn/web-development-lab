<?php

declare(strict_types=1);

require_once __DIR__ . '/php/bootstrap.php';

$user = current_user();
$now = new DateTimeImmutable('now');
$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function booking_json(int $code, array $body): never
{
    header('Content-Type: application/json; charset=utf-8');
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if ($user === null) {
        if ($wantsJson) {
            booking_json(401, ['ok' => false, 'message' => 'Цаг авахын тулд нэвтэрнэ үү.']);
        }
        flash_set('error', 'Цаг авахын тулд нэвтэрнэ үү.');
        redirect('login.php');
    }
    if (!csrf_valid()) {
        if ($wantsJson) {
            booking_json(403, ['ok' => false, 'message' => 'Хуудас хугацаа хэтэрсэн байна. Дахин ачаалж оролдоно уу.']);
        }
        http_response_code(403);
        exit('Хүсэлт буруу байна.');
    }

    $result = save_booking(BOOKINGS_FILE, $_POST, $now, service_titles(SERVICES_FILE), $user['id']);

    if ($wantsJson) {
        booking_json($result['valid'] ? 201 : 422, $result['valid']
            ? ['ok' => true, 'booking' => $result['booking']]
            : ['ok' => false, 'errors' => $result['errors']]);
    }
    if ($result['valid']) {
        redirect('booking.php?id=' . $result['booking']['id']);
    }
    $errors = $result['errors'];
    $booking = null;
    http_response_code(422);
} else {
    $user = require_login();
    $id = input_int($_GET, 'id', 0, 0);
    $booking = null;
    foreach (read_bookings(BOOKINGS_FILE) as $b) {
        if ($b['id'] === $id && ($user['role'] === 'admin' || ($b['user_id'] ?? 0) === $user['id'])) {
            $booking = $b;
        }
    }
    if ($booking === null) {
        redirect('account.php', 302);
    }
    $errors = [];
}

page_start($booking ? 'Захиалга баталгаажлаа' : 'Захиалгад алдаа гарлаа', $user);
?>
<main class="section booking-result">
    <?php if ($booking): ?>
        <h1 class="section__title">Захиалга хүлээн авлаа ✓</h1>
        <dl class="booking-result__list">
            <dt>Дугаар</dt><dd>№<?= e($booking['id']) ?></dd>
            <dt>Нэр</dt><dd><?= e($booking['name']) ?></dd>
            <dt>Утас</dt><dd><?= e($booking['phone']) ?></dd>
            <dt>Үйлчилгээ</dt><dd><?= e($booking['service']) ?></dd>
            <dt>Өдөр, цаг</dt><dd><?= e($booking['date']) ?>, <?= e($booking['time']) ?></dd>
            <dt>Төлөв</dt><dd><?= status_badge($booking['status']) ?></dd>
        </dl>
        <a class="button button--primary" href="account.php">Миний захиалгууд</a>
    <?php else: ?>
        <h1 class="section__title">Захиалгад алдаа гарлаа</h1>
        <ul class="booking-result__errors" role="alert">
            <?php foreach ($errors as $message): ?>
                <li><?= e($message) ?></li>
            <?php endforeach; ?>
        </ul>
        <a class="button button--primary" href="index.html#appointment">Нүүр хуудас руу буцах</a>
    <?php endif; ?>
</main>
<?php page_end();
