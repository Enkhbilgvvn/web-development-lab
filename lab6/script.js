const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');

function applyTheme(theme) {
    root.dataset.theme = theme;
    const isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.querySelector('.theme-icon').textContent = isDark ? '☀️' : '🌙';
    themeBtn.querySelector('.theme-label').textContent = isDark ? 'Гэгээлэг горим' : 'Харанхуй горим';
}

let savedTheme = null;
try {
    savedTheme = localStorage.getItem('theme');
} catch (e) {}
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
        localStorage.setItem('theme', next);
    } catch (e) {}
});

document.querySelectorAll('.flip-card').forEach((card) => {
    const front = card.querySelector('.flip-front');
    const back = card.querySelector('.flip-back');
    const openBtn = front.querySelector('.flip-btn');
    const closeBtn = back.querySelector('.flip-btn');

    function setFlipped(flipped) {
        card.classList.toggle('is-flipped', flipped);
        front.inert = flipped;
        back.inert = !flipped;
        openBtn.setAttribute('aria-expanded', String(flipped));
        (flipped ? closeBtn : openBtn).focus();
    }

    openBtn.addEventListener('click', () => setFlipped(true));
    closeBtn.addEventListener('click', () => setFlipped(false));
});
