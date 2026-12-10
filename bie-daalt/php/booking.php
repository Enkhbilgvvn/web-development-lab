<?php

declare(strict_types=1);

require_once __DIR__ . '/functions.php';
require_once __DIR__ . '/store.php';

const BOOKING_HOURS = [0 => null, 1 => ['09:00', '17:30'], 2 => ['09:00', '17:30'], 3 => ['09:00', '17:30'], 4 => ['09:00', '17:30'], 5 => ['09:00', '17:30'], 6 => ['10:00', '15:30']];
const BOOKING_MAX_DAYS = 60;

function service_titles(string $file): array
{
    $data = json_decode((string) @file_get_contents($file), true);
    return is_array($data) ? array_column($data, 'title') : [];
}

function slot_taken(array $bookings, string $date, string $time): bool
{
    foreach ($bookings as $b) {
        if ($b['status'] !== 'cancelled' && $b['date'] === $date && $b['time'] === $time) {
            return true;
        }
    }
    return false;
}

function validate_booking(array $input, DateTimeImmutable $now, array $services, array $bookings = []): array
{
    $data = [
        'name' => input_string($input, 'name', '', 100),
        'phone' => input_string($input, 'phone', '', 20),
        'service' => input_string($input, 'service', '', 100),
        'date' => input_string($input, 'date', '', 10),
        'time' => input_string($input, 'time', '', 5),
    ];
    $errors = [];

    $nameLength = preg_match_all('/./us', $data['name']);
    if ($nameLength < 2 || $nameLength > 50) {
        $errors['name'] = 'Нэр 2–50 тэмдэгт байна.';
    } elseif (preg_match('/\d/', $data['name'])) {
        $errors['name'] = 'Нэрэнд тоо орох ёсгүй.';
    }
    if (!preg_match('/^[0-9]{8}$/', $data['phone'])) {
        $errors['phone'] = '8 оронтой утасны дугаар оруулна уу.';
    }
    if (!in_array($data['service'], $services, true)) {
        $errors['service'] = 'Үйлчилгээ сонгоно уу.';
    }

    $today = $now->setTime(0, 0);
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $data['date'], $now->getTimezone());
    if ($date === false || $date->format('Y-m-d') !== $data['date']) {
        $errors['date'] = 'Өдрөө сонгоно уу.';
    } elseif ($date < $today) {
        $errors['date'] = 'Өнгөрсөн өдөр сонгох боломжгүй.';
    } elseif ($today->diff($date)->days > BOOKING_MAX_DAYS) {
        $errors['date'] = BOOKING_MAX_DAYS . ' хоногоос хойших цаг авах боломжгүй.';
    } elseif (BOOKING_HOURS[(int) $date->format('w')] === null) {
        $errors['date'] = 'Ням гарагт эмнэлэг амарна.';
    }

    if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $data['time'])) {
        $errors['time'] = 'Цагаа сонгоно уу.';
    } elseif (!isset($errors['date'])) {
        [$open, $last] = BOOKING_HOURS[(int) $date->format('w')];
        if (!preg_match('/:(00|30)$/', $data['time'])) {
            $errors['time'] = 'Цаг 30 минутын алхамтай (жишээ нь 10:00, 10:30).';
        } elseif ($data['time'] < $open || $data['time'] > $last) {
            $errors['time'] = "Энэ өдөр $open–$last хооронд цаг авна.";
        } elseif ($date == $today && $data['time'] <= $now->format('H:i')) {
            $errors['time'] = 'Өнгөрсөн цаг сонгох боломжгүй.';
        } elseif (slot_taken($bookings, $data['date'], $data['time'])) {
            $errors['time'] = 'Энэ цаг аль хэдийн захиалагдсан. Өөр цаг сонгоно уу.';
        }
    }

    return ['data' => $data, 'errors' => $errors, 'valid' => $errors === []];
}

function read_bookings(string $file): array
{
    return store_read($file);
}

function booking_status_label(string $status): string
{
    return ['pending' => 'Хүлээгдэж буй', 'confirmed' => 'Баталгаажсан', 'cancelled' => 'Цуцлагдсан'][$status] ?? $status;
}

function save_booking(string $file, array $input, DateTimeImmutable $now, array $services, int $userId): array
{
    return store_update($file, function (array &$bookings) use ($input, $now, $services, $userId): array {
        $check = validate_booking($input, $now, $services, $bookings);
        if ($check['valid']) {
            $id = array_reduce($bookings, fn($max, $b) => max($max, $b['id']), 0) + 1;
            $booking = ['id' => $id, 'user_id' => $userId, 'status' => 'pending'] + $check['data'] + ['created' => $now->format('c')];
            $bookings[] = $booking;
            $check['booking'] = $booking;
        }
        return $check;
    });
}

function change_booking(string $file, int $id, string $action, array $user, DateTimeImmutable $now): bool
{
    return store_update($file, function (array &$bookings) use ($id, $action, $user, $now): bool {
        foreach ($bookings as $i => $b) {
            if ($b['id'] !== $id) {
                continue;
            }
            $isAdmin = $user['role'] === 'admin';
            if (!$isAdmin && ($b['user_id'] ?? 0) !== $user['id']) {
                return false;
            }
            if ($action === 'cancel') {
                $start = DateTimeImmutable::createFromFormat('Y-m-d H:i', $b['date'] . ' ' . $b['time'], $now->getTimezone());
                if ($b['status'] === 'cancelled' || (!$isAdmin && $start < $now)) {
                    return false;
                }
                $bookings[$i]['status'] = 'cancelled';
                return true;
            }
            if (!$isAdmin) {
                return false;
            }
            if ($action === 'confirm' && $b['status'] === 'pending') {
                $bookings[$i]['status'] = 'confirmed';
                return true;
            }
            if ($action === 'delete') {
                array_splice($bookings, $i, 1);
                return true;
            }
            return false;
        }
        return false;
    });
}

function sort_bookings(array $bookings): array
{
    usort($bookings, fn($a, $b) => [$a['date'], $a['time']] <=> [$b['date'], $b['time']]);
    return $bookings;
}
