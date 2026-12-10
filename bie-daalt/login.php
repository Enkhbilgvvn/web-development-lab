<?php

declare(strict_types=1);

require_once __DIR__ . '/php/bootstrap.php';

$user = current_user();
if ($user !== null) {
    redirect($user['role'] === 'admin' ? 'admin.php' : 'account.php');
}

$errors = [];
$email = '';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!csrf_valid()) {
        http_response_code(403);
        $errors['login'] = 'Хуудас хугацаа хэтэрсэн байна. Дахин оролдоно уу.';
    } else {
        $email = strtolower(input_string($_POST, 'email', '', 100));
        $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
        $found = verify_login(store_read(USERS_FILE), $email, $password);
        if ($found !== null) {
            login_user($found);
            redirect($found['role'] === 'admin' ? 'admin.php' : 'account.php');
        }
        http_response_code(401);
        $errors['login'] = 'Имэйл эсвэл нууц үг буруу байна.';
    }
}

page_start('Нэвтрэх');
?>
<main class="section auth">
    <h1 class="section__title">Нэвтрэх</h1>
    <form class="form auth__form" method="post" action="login.php">
        <?= csrf_field() ?>
        <?= field_error($errors, 'login') ?>
        <div class="form__field">
            <label class="form__label" for="email">Имэйл</label>
            <input class="form__input" type="email" id="email" name="email" value="<?= e($email) ?>" required autocomplete="email">
        </div>
        <div class="form__field">
            <label class="form__label" for="password">Нууц үг</label>
            <input class="form__input" type="password" id="password" name="password" required autocomplete="current-password">
        </div>
        <button type="submit" class="form__button">Нэвтрэх</button>
        <p class="auth__alt">Бүртгэлгүй юу? <a href="register.php">Бүртгүүлэх</a></p>
    </form>
</main>
<?php page_end();
