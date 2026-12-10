const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');

function applyTheme(theme) {
    root.dataset.theme = theme;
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
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
        localStorage.setItem('lab8-theme', next);
    } catch (e) {}
});

const menuBtn = document.getElementById('menu-btn');
const menu = document.getElementById('main-menu');

menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('hidden') === false;
    menu.classList.toggle('flex', open);
    menuBtn.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.like-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const liked = btn.getAttribute('aria-pressed') === 'true';
        const count = btn.querySelector('span');
        count.textContent = Number(count.textContent) + (liked ? -1 : 1);
        btn.setAttribute('aria-pressed', String(!liked));
    });
});

const form = document.getElementById('feedback-form');
const success = document.getElementById('form-success');
const agree = document.getElementById('agree');
const agreeError = document.getElementById('agree-error');

agree.addEventListener('change', () => {
    agreeError.classList.toggle('hidden', agree.checked || !form.dataset.submitted);
});

form.addEventListener('submit', (event) => {
    event.preventDefault();
    success.classList.add('hidden');

    if (!form.checkValidity()) {
        form.dataset.submitted = 'true';
        agreeError.classList.toggle('hidden', agree.checked);
        form.querySelector(':invalid').focus();
        return;
    }

    delete form.dataset.submitted;
    agreeError.classList.add('hidden');
    form.reset();
    success.classList.remove('hidden');
});
