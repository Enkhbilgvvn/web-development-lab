const navAuth = document.getElementById('nav-auth');
const loginNote = document.getElementById('booking-login-note');
const formForCsrf = document.getElementById('booking-form');

function makeNavLink(me) {
    const link = document.createElement('a');
    link.className = 'nav__link';
    link.href = me.role === 'admin' ? 'admin.php' : 'account.php';
    link.textContent = me.role === 'admin' ? 'Админ' : 'Миний хуудас';
    return link;
}

function makeLogoutForm(me) {
    const form = document.createElement('form');
    form.className = 'nav__logout';
    form.method = 'post';
    form.action = 'logout.php';

    const token = document.createElement('input');
    token.type = 'hidden';
    token.name = 'csrf';
    token.value = me.csrf;

    const button = document.createElement('button');
    button.type = 'submit';
    button.className = 'nav__link nav__link--button';
    button.textContent = 'Гарах';

    form.append(token, button);
    return form;
}

function fillBookingForm(me) {
    const token = document.createElement('input');
    token.type = 'hidden';
    token.name = 'csrf';
    token.value = me.csrf;
    formForCsrf.prepend(token);

    const nameInput = formForCsrf.elements.name;
    const phoneInput = formForCsrf.elements.phone;
    function prefill() {
        if (nameInput.value === '') nameInput.value = me.name;
        if (phoneInput.value === '') phoneInput.value = me.phone;
    }

    prefill();
    formForCsrf.addEventListener('reset', () => setTimeout(prefill, 0));
}

async function loadMe() {
    try {
        const res = await fetch('me.php', { credentials: 'same-origin' });
        if (!(res.headers.get('Content-Type') || '').includes('application/json')) return;
        const me = await res.json();
        if (!me.loggedIn) return;
        navAuth.replaceChildren(makeNavLink(me), makeLogoutForm(me));
        loginNote.hidden = true;
        fillBookingForm(me);
    } catch (err) {}
}

loadMe();
