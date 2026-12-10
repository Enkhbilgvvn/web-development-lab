const LETTER = /[A-Za-zА-Яа-яЁёӨөҮү]/;
const DIGIT = /[0-9]/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ok() {
    return { valid: true, error: '' };
}

function fail(error) {
    return { valid: false, error };
}

function validateName(value) {
    const name = String(value ?? '').trim();
    if (name === '') return fail('Нэрээ оруулна уу.');
    if (name.length < 2 || name.length > 50) return fail('Нэр 2–50 тэмдэгт байна.');
    if (DIGIT.test(name)) return fail('Нэрэнд тоо орох ёсгүй.');
    return ok();
}

function validateEmail(value) {
    const email = String(value ?? '');
    if (email.trim() === '') return fail('Имэйлээ оруулна уу.');
    if (/\s/.test(email)) return fail('Имэйлд хоосон зай орох ёсгүй.');
    if (!EMAIL.test(email)) return fail('Имэйл нэр@домэйн.өргөтгөл хэлбэртэй байна.');
    return ok();
}

function validatePassword(value) {
    const password = String(value ?? '');
    if (password.length < 8) return fail('Нууц үг дор хаяж 8 тэмдэгт байна.');
    if (/\s/.test(password)) return fail('Нууц үгэнд хоосон зай орох ёсгүй.');
    if (!LETTER.test(password) || !DIGIT.test(password)) return fail('Нууц үг үсэг болон тоо агуулна.');
    return ok();
}

function validateMessage(value) {
    const message = String(value ?? '').trim();
    if (message.length < 10 || message.length > 500) return fail('Санал 10–500 тэмдэгт байна.');
    return ok();
}

if (typeof module !== 'undefined') {
    module.exports = { validateName, validateEmail, validatePassword, validateMessage };
}
