const STORAGE_KEY = 'lab10-album';

function loadAlbum() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return FeaturedAlbum.from(saved);
        }
    } catch (e) {}
    return new FeaturedAlbum(initialPhotos);
}

function saveAlbum() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(album));
    } catch (e) {}
}

const album = loadAlbum();

const grid = document.getElementById('grid');
const featuredGrid = document.getElementById('featured');
const searchInput = document.getElementById('search');
const tagSelect = document.getElementById('tag');
const placeSelect = document.getElementById('place');
const sortSelect = document.getElementById('sort');
const countEl = document.getElementById('count');

function makeCard(photo, featured = false) {
    const card = document.createElement('article');
    card.className = 'card' + (featured ? ' card--featured' : '');

    const img = document.createElement('img');
    img.src = photo.src || 'img/photo1.jpg';
    img.alt = photo.alt || photo.title;
    img.width = 900;
    img.height = 600;
    img.loading = 'lazy';

    const body = document.createElement('div');
    body.className = 'card__body';

    const title = document.createElement('h3');
    title.textContent = photo.title;

    const meta = document.createElement('p');
    meta.className = 'card__meta';
    meta.textContent = `${photo.place} · ${photo.date}`;

    const tags = document.createElement('p');
    tags.className = 'card__tags';
    tags.textContent = photo.tags.map((t) => `#${t}`).join(' ');

    const like = document.createElement('button');
    like.type = 'button';
    like.className = 'like-btn';
    like.dataset.id = photo.id;
    like.setAttribute('aria-label', `${photo.title}: таалагдсан (${photo.likes})`);
    like.textContent = `♥ ${photo.likes}`;

    body.append(title, meta, tags, like);
    card.append(img, body);
    return card;
}

function renderCards(container, photos, featured = false) {
    container.replaceChildren(...photos.map((photo) => makeCard(photo, featured)));
}

function currentList() {
    let list = album.photos;
    list = searchByTitle(list, searchInput.value);
    list = filterByTag(list, tagSelect.value);
    list = filterByPlace(list, placeSelect.value);
    if (sortSelect.value === 'likes') list = sortByLikes(list);
    if (sortSelect.value === 'date') list = sortByDate(list);
    if (sortSelect.value === 'title') list = sortByTitle(list);
    return list;
}

function fillSelect(select, values, allLabel) {
    const current = select.value;
    const options = [new Option(allLabel, ''), ...values.map((v) => new Option(v, v))];
    select.replaceChildren(...options);
    select.value = values.includes(current) ? current : '';
}

function render() {
    const photos = album.photos;
    fillSelect(tagSelect, uniqueTags(photos), 'Бүх шошго');
    fillSelect(placeSelect, Object.keys(groupByPlace(photos)), 'Бүх салбар');

    const list = currentList();
    renderCards(grid, list);
    renderCards(featuredGrid, album.featured, true);
    countEl.textContent = `${list.length} / ${album.size} зураг · нийт ${totalLikes(photos)} ♥`;
}

function handleLike(event) {
    const btn = event.target.closest('.like-btn');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    album.like(id);
    saveAlbum();
    render();
    const again = document.querySelector(`#${event.currentTarget.id} .like-btn[data-id="${id}"]`);
    if (again) again.focus();
}

grid.addEventListener('click', handleLike);
featuredGrid.addEventListener('click', handleLike);
[searchInput, tagSelect, placeSelect, sortSelect].forEach((el) => {
    el.addEventListener(el === searchInput ? 'input' : 'change', render);
});

const addForm = document.getElementById('add-form');
const addStatus = document.getElementById('add-status');
const withLabel = (result, label) =>
    result.valid ? result : { valid: false, error: `${label} 2–50 тэмдэгт, тоо агуулаагүй байна.` };

const addRules = {
    title: (v) => withLabel(validateName(v), 'Гарчиг'),
    place: (v) => withLabel(validateName(v), 'Салбарын нэр'),
    date: (v) => (v ? { valid: true, error: '' } : { valid: false, error: 'Огноо сонгоно уу.' }),
};

addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    let ok = true;
    let first = null;
    Object.entries(addRules).forEach(([name, rule]) => {
        const input = addForm.elements[name];
        const result = rule(input.value);
        document.getElementById(`${name}-error`).textContent = result.error;
        input.setAttribute('aria-invalid', String(!result.valid));
        if (!result.valid && !first) first = input;
        ok = ok && result.valid;
    });
    if (!ok) {
        first.focus();
        return;
    }
    const { title, place, date } = Object.fromEntries(new FormData(addForm));
    const added = album.add({ title: title.trim(), place: place.trim(), date, src: 'img/photo1.jpg' });
    saveAlbum();
    addForm.reset();
    addStatus.textContent = `"${added.title}" нэмэгдлээ (id: ${added.id}).`;
    render();
});

document.getElementById('reset-btn').addEventListener('click', () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    location.reload();
});

render();
