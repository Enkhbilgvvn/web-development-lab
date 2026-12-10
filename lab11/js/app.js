const grid = document.getElementById('grid');
const likedCountEl = document.getElementById('liked-count');
const lightbox = createLightbox(document.getElementById('lightbox'));

const likedCounter = createCounter(0);
let liked = new Set();
let activeTab = 'all';
let query = '';

function visiblePhotos() {
    const q = query.trim().toLowerCase();
    return filterByTab(photos, activeTab).filter((p) => q === '' || p.title.toLowerCase().includes(q));
}

function makeCard(photo, index) {
    const isLiked = liked.has(photo.id);
    const card = document.createElement('article');
    card.className = 'card';

    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'card__open';
    open.dataset.index = index;
    open.setAttribute('aria-label', `${photo.title}: томруулж харах`);
    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = '';
    img.width = 900;
    img.height = 600;
    img.loading = 'lazy';
    open.appendChild(img);

    const body = document.createElement('div');
    body.className = 'card__body';
    const title = document.createElement('h2');
    title.textContent = photo.title;
    const place = document.createElement('p');
    place.className = 'card__meta';
    place.textContent = photo.place;

    const like = document.createElement('button');
    like.type = 'button';
    like.className = 'like-btn';
    like.dataset.id = photo.id;
    like.setAttribute('aria-pressed', String(isLiked));
    like.setAttribute('aria-label', `${photo.title}: таалагдсан`);
    like.textContent = `${isLiked ? '♥' : '♡'} ${photo.likes + (isLiked ? 1 : 0)}`;

    body.append(title, place, like);
    card.append(open, body);
    return card;
}

function render(focusSelector) {
    const list = visiblePhotos();
    grid.replaceChildren(...list.map(makeCard));
    grid.setAttribute('aria-busy', 'false');
    likedCountEl.textContent = `Таалагдсан: ${likedCounter.value}`;
    showEcho(query.trim(), list.length);
    if (focusSelector) {
        const el = grid.querySelector(focusSelector);
        if (el) el.focus();
    }
}

grid.addEventListener('click', (event) => {
    const likeBtn = event.target.closest('.like-btn');
    if (likeBtn) {
        const id = Number(likeBtn.dataset.id);
        const wasLiked = liked.has(id);
        liked = toggleInSet(liked, id);
        if (wasLiked) likedCounter.decrement();
        else likedCounter.increment();
        render(`.like-btn[data-id="${id}"]`);
        return;
    }
    const openBtn = event.target.closest('.card__open');
    if (openBtn) {
        lightbox.open(visiblePhotos(), Number(openBtn.dataset.index), openBtn);
    }
});

initTabs(document.getElementById('tablist'), (tab) => {
    activeTab = tab;
    render();
});

searchInput.addEventListener(
    'input',
    debounce((event) => {
        query = event.target.value;
        render();
    }, 300),
);
