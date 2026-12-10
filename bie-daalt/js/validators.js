const DIGIT = /[0-9]/;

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

function validatePhone(value) {
    const phone = String(value ?? '').trim();
    if (phone === '') return fail('Утасны дугаараа оруулна уу.');
    if (!/^[0-9]{8}$/.test(phone)) return fail('8 оронтой утасны дугаар оруулна уу.');
    return ok();
}

if (typeof module !== 'undefined') {
    module.exports = { validateName, validatePhone };
}
