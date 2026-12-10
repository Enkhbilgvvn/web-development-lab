const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');

function applyTheme(theme) {
    root.setAttribute('data-bs-theme', theme);
    const isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.textContent = isDark ? 'Light mode' : 'Dark mode';
}

let saved = null;
try {
    saved = localStorage.getItem('lab8-theme');
} catch (e) {}
applyTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
        localStorage.setItem('lab8-theme', next);
    } catch (e) {}
});

document.querySelectorAll('.like-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const liked = btn.getAttribute('aria-pressed') === 'true';
        const count = btn.querySelector('span');
        count.textContent = Number(count.textContent) + (liked ? -1 : 1);
        btn.setAttribute('aria-pressed', String(!liked));
    });
});

const form = document.querySelector('.needs-validation');
const success = document.getElementById('form-success');

form.addEventListener('submit', (event) => {
    event.preventDefault();
    success.classList.add('d-none');

    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        form.querySelector(':invalid').focus();
        return;
    }

    form.classList.remove('was-validated');
    form.reset();
    success.classList.remove('d-none');
});
