const form = document.getElementById('feedback-form');
const formStatus = document.getElementById('form-status');

const fields = {
    name: validateName,
    email: validateEmail,
    password: validatePassword,
    message: validateMessage,
};

function showResult(input, result) {
    const errorEl = document.getElementById(`${input.id}-error`);
    errorEl.textContent = result.error;
    input.setAttribute('aria-invalid', String(!result.valid));
    input.classList.toggle('is-invalid', !result.valid);
    input.classList.toggle('is-valid', result.valid);
}

function checkField(input) {
    const result = fields[input.name](input.value);
    showResult(input, result);
    return result.valid;
}

Object.keys(fields).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => checkField(input));
    input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
            checkField(input);
        }
    });
});

form.addEventListener('submit', (event) => {
    event.preventDefault();
    formStatus.textContent = '';
    formStatus.className = 'form-status';

    let firstInvalid = null;
    Object.keys(fields).forEach((name) => {
        const input = form.elements[name];
        if (!checkField(input) && !firstInvalid) {
            firstInvalid = input;
        }
    });

    if (firstInvalid) {
        firstInvalid.focus();
        formStatus.textContent = 'Алдаатай талбаруудыг засна уу.';
        formStatus.classList.add('form-status--error');
        return;
    }

    const name = form.elements.name.value.trim();
    form.reset();
    form.querySelectorAll('.is-valid').forEach((el) => el.classList.remove('is-valid'));
    formStatus.textContent = `Баярлалаа, ${name}! Таны санал илгээгдлээ.`;
    formStatus.classList.add('form-status--success');
});
