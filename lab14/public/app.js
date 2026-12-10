const API = '/api/photos';
const grid = document.getElementById('grid');
const statusEl = document.getElementById('status');
const pager = document.getElementById('pager');
const filters = document.getElementById('filters');
const tagSelect = filters.elements.tag;
const createForm = document.getElementById('create-form');
const createStatus = document.getElementById('create-status');

let page = 1;
let timer = null;

async function request(url, options = {}) {
    const res = await fetch(url, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    });
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) {
        const err = new Error((data && data.error) || `HTTP ${res.status}`);
        err.status = res.status;
        err.data = data;
        throw err;
    }
    document.getElementById('server-name').textContent = res.headers.get('X-Powered-By') || 'Node.js';
    return data;
}

function makeCard(photo) {
    const card = document.createElement('article');
    card.className = 'card';
    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = photo.title;
    img.width = 900;
    img.height = 600;
    img.loading = 'lazy';
    const body = document.createElement('div');
    body.className = 'card__body';
    const h = document.createElement('h2');
    h.textContent = photo.title;
    const meta = document.createElement('p');
    meta.className = 'card__meta';
    meta.textContent = `${photo.place} · ${photo.tags.map((t) => '#' + t).join(' ')}`;
    const like = document.createElement('button');
    like.type = 'button';
    like.className = 'like-btn';
    like.dataset.id = photo.id;
    like.textContent = `♥ ${photo.likes}`;
    like.setAttribute('aria-label', `${photo.title}: таалагдсан (${photo.likes})`);
    body.append(h, meta, like);
    card.append(img, body);
    return card;
}

function renderPager(data) {
    pager.replaceChildren();
    for (let p = 1; p <= data.pages; p++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = p;
        btn.dataset.page = p;
        if (p === data.page) btn.setAttribute('aria-current', 'page');
        pager.appendChild(btn);
    }
}

async function load() {
    const params = new URLSearchParams(new FormData(filters));
    params.set('page', page);
    params.set('per', 6);
    statusEl.textContent = 'Ачаалж байна…';
    try {
        const data = await request(`${API}?${params}`);
        const current = tagSelect.value;
        tagSelect.replaceChildren(new Option('Бүгд', ''), ...data.tags.map((t) => new Option(t, t)));
        tagSelect.value = data.tags.includes(current) ? current : '';
        grid.replaceChildren(...data.items.map(makeCard));
        renderPager(data);
        statusEl.textContent = `${data.total} зураг · ${data.page} / ${data.pages} хуудас`;
    } catch (err) {
        statusEl.textContent = `Алдаа: ${err.message}`;
    }
}

filters.addEventListener('input', (event) => {
    page = 1;
    clearTimeout(timer);
    timer = setTimeout(load, event.target.name === 'q' ? 300 : 0);
});
filters.addEventListener('submit', (event) => event.preventDefault());

pager.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-page]');
    if (!btn) return;
    page = Number(btn.dataset.page);
    load();
});

grid.addEventListener('click', async (event) => {
    const btn = event.target.closest('.like-btn');
    if (!btn) return;
    btn.disabled = true;
    try {
        const data = await request(`${API}/${btn.dataset.id}/like`, { method: 'POST' });
        btn.textContent = `♥ ${data.likes}`;
    } catch (err) {
        statusEl.textContent = `Алдаа: ${err.message}`;
    } finally {
        btn.disabled = false;
        btn.focus();
    }
});

createForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    ['title', 'place'].forEach((k) => (document.getElementById(`${k}-error`).textContent = ''));
    const body = Object.fromEntries(new FormData(createForm));
    try {
        const photo = await request(API, { method: 'POST', body: JSON.stringify(body) });
        createForm.reset();
        createStatus.textContent = `"${photo.title}" нэмэгдлээ (id ${photo.id}).`;
        load();
    } catch (err) {
        if (err.status === 422) {
            Object.entries(err.data.errors).forEach(([k, msg]) => (document.getElementById(`${k}-error`).textContent = msg));
            createStatus.textContent = '';
        } else {
            createStatus.textContent = `Алдаа: ${err.message}`;
        }
    }
});

load();
