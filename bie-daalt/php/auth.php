<?php

declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/functions.php';
require_once __DIR__ . '/store.php';

const DUMMY_HASH = '$2y$10$usesomesillystringforeAbCdEfGhIjKlMnOpQrStUvWxYz01234567';

function session_boot(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => !empty($_SERVER['HTTPS']),
    ]);
    session_name('smile_session');
    session_start();
}

function csrf_token(): string
{
    session_boot();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_valid(): bool
{
    session_boot();
    $sent = $_POST['csrf'] ?? '';
    return is_string($sent) && $sent !== '' && hash_equals($_SESSION['csrf'] ?? '', $sent);
}

function current_user(): ?array
{
    session_boot();
    $id = $_SESSION['uid'] ?? null;
    if (!is_int($id)) {
        return null;
    }
    foreach (store_read(USERS_FILE) as $user) {
        if ($user['id'] === $id) {
            return $user;
        }
    }
    return null;
}

function login_user(array $user): void
{
    session_boot();
    session_regenerate_id(true);
    $_SESSION['uid'] = $user['id'];
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function logout_user(): void
{
    session_boot();
    $_SESSION = [];
    $params = session_get_cookie_params();
    setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $params['path'], 'httponly' => true, 'samesite' => 'Lax']);
    session_destroy();
}

function redirect(string $to, int $code = 303): never
{
    header('Location: ' . $to, true, $code);
    exit;
}

function flash_set(string $type, string $message): void
{
    session_boot();
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function flash_get(): ?array
{
    session_boot();
    $flash = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $flash;
}

function find_user_by_email(array $users, string $email): ?array
{
    foreach ($users as $user) {
        if ($user['email'] === $email) {
            return $user;
        }
    }
    return null;
}

function verify_login(array $users, string $email, string $password): ?array
{
    $user = find_user_by_email($users, $email);
    $ok = password_verify($password, $user['password_hash'] ?? DUMMY_HASH);
    return ($user !== null && $ok) ? $user : null;
}

function validate_name_rules(string $name): ?string
{
    $length = preg_match_all('/./us', $name);
    if ($name === '') {
        return 'Нэрээ оруулна уу.';
    }
    if ($length < 2 || $length > 50) {
        return 'Нэр 2–50 тэмдэгт байна.';
    }
    if (preg_match('/\d/', $name)) {
        return 'Нэрэнд тоо орох ёсгүй.';
    }
    return null;
}

function validate_password_rules(string $password): ?string
{
    if (strlen($password) < 8) {
        return 'Нууц үг дор хаяж 8 тэмдэгт байна.';
    }
    if (strlen($password) > 200) {
        return 'Нууц үг хэт урт байна.';
    }
    if (preg_match('/\s/', $password)) {
        return 'Нууц үгэнд хоосон зай орох ёсгүй.';
    }
    if (!preg_match('/[A-Za-zА-Яа-яЁёӨөҮү]/u', $password) || !preg_match('/[0-9]/', $password)) {
        return 'Нууц үг үсэг болон тоо агуулна.';
    }
    return null;
}

function validate_registration(array $input, array $users): array
{
    $data = [
        'name' => input_string($input, 'name', '', 100),
        'email' => strtolower(input_string($input, 'email', '', 100)),
        'phone' => input_string($input, 'phone', '', 20),
        'password' => is_string($input['password'] ?? null) ? $input['password'] : '',
        'password2' => is_string($input['password2'] ?? null) ? $input['password2'] : '',
    ];
    $errors = [];

    if (($message = validate_name_rules($data['name'])) !== null) {
        $errors['name'] = $message;
    }
    if ($data['email'] === '') {
        $errors['email'] = 'Имэйлээ оруулна уу.';
    } elseif (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $data['email'])) {
        $errors['email'] = 'Имэйл нэр@домэйн.өргөтгөл хэлбэртэй байна.';
    } elseif (find_user_by_email($users, $data['email']) !== null) {
        $errors['email'] = 'Энэ имэйл бүртгэлтэй байна.';
    }
    if (!preg_match('/^[0-9]{8}$/', $data['phone'])) {
        $errors['phone'] = '8 оронтой утасны дугаар оруулна уу.';
    }
    if (($message = validate_password_rules($data['password'])) !== null) {
        $errors['password'] = $message;
    } elseif ($data['password'] !== $data['password2']) {
        $errors['password2'] = 'Нууц үг таарахгүй байна.';
    }

    return ['data' => $data, 'errors' => $errors, 'valid' => $errors === []];
}

function create_user(string $file, array $data, string $role = 'user'): ?array
{
    return store_update($file, function (array &$users) use ($data, $role): ?array {
        if (find_user_by_email($users, $data['email']) !== null) {
            return null;
        }
        $id = array_reduce($users, fn($max, $u) => max($max, $u['id']), 0) + 1;
        $user = [
            'id' => $id,
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'role' => $role,
            'password_hash' => password_hash($data['password'], PASSWORD_DEFAULT),
            'created' => date('c'),
        ];
        $users[] = $user;
        return $user;
    });
}

function require_login(): array
{
    $user = current_user();
    if ($user === null) {
        flash_set('error', 'Эхлээд нэвтэрнэ үү.');
        redirect('login.php');
    }
    return $user;
}

function require_admin(): array
{
    $user = require_login();
    if ($user['role'] !== 'admin') {
        http_response_code(403);
        page_start('Хандах эрхгүй', $user);
        echo '<main class="section account"><h1 class="section__title">Хандах эрхгүй</h1><p>Энэ хуудас зөвхөн админд зориулагдсан.</p><a class="button button--primary" href="account.php">Миний хуудас руу</a></main>';
        page_end();
        exit;
    }
    return $user;
}
