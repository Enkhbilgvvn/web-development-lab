<?php

declare(strict_types=1);

require_once __DIR__ . '/php/bootstrap.php';

$user = current_user();
if ($user !== null) {
    redirect($user['role'] === 'admin' ? 'admin.php' : 'account.php');
}

$errors = [];
$old = ['name' => '', 'email' => '', 'phone' => ''];

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!csrf_valid()) {
        http_response_code(403);
        $errors['form'] = 'Хуудас хугацаа хэтэрсэн байна. Дахин оролдоно уу.';
    } else {
        $check = validate_registration($_POST, store_read(USERS_FILE));
        $old = ['name' => $check['data']['name'], 'email' => $check['data']['email'], 'phone' => $check['data']['phone']];
        $errors = $check['errors'];
        if ($check['valid']) {
            $created = create_user(USERS_FILE, $check['data']);
            if ($created === null) {
                $errors['email'] = 'Энэ имэйл бүртгэлтэй байна.';
            } else {
                login_user($created);
                flash_set('success', 'Амжилттай бүртгэгдлээ. Тавтай морил!');
                redirect('account.php');
            }
        } else {
            http_response_code(422);
        }
    }
}

page_start('Бүртгүүлэх');
?>
<main class="section auth">
    <h1 class="section__title">Бүртгүүлэх</h1>
    <form class="form auth__form" method="post" action="register.php">
        <?= csrf_field() ?>
        <?= field_error($errors, 'form') ?>
        <div class="form__field">
            <label class="form__label" for="name">Нэр</label>
            <input class="form__input" type="text" id="name" name="name" value="<?= e($old['name']) ?>" required minlength="2" maxlength="50" autocomplete="name">
            <?= field_error($errors, 'name') ?>
        </div>
        <div class="form__field">
            <label class="form__label" for="email">Имэйл</label>
            <input class="form__input" type="email" id="email" name="email" value="<?= e($old['email']) ?>" required autocomplete="email">
            <?= field_error($errors, 'email') ?>
        </div>
        <div class="form__field">
            <label class="form__label" for="phone">Утасны дугаар</label>
            <input class="form__input" type="tel" id="phone" name="phone" value="<?= e($old['phone']) ?>" required pattern="[0-9]{8}" inputmode="numeric" maxlength="8" autocomplete="tel">
            <?= field_error($errors, 'phone') ?>
        </div>
        <div class="form__field">
            <label class="form__label" for="password">Нууц үг</label>
            <input class="form__input" type="password" id="password" name="password" required minlength="8" autocomplete="new-password">
            <p class="form__hint">Дор хаяж 8 тэмдэгт, үсэг болон тоотой.</p>
            <?= field_error($errors, 'password') ?>
        </div>
        <div class="form__field">
            <label class="form__label" for="password2">Нууц үг давтах</label>
            <input class="form__input" type="password" id="password2" name="password2" required autocomplete="new-password">
            <?= field_error($errors, 'password2') ?>
        </div>
        <button type="submit" class="form__button">Бүртгүүлэх</button>
        <p class="auth__alt">Бүртгэлтэй юу? <a href="login.php">Нэвтрэх</a></p>
    </form>
</main>
<?php page_end();
