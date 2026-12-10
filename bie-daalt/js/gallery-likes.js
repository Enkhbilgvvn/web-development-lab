const LIKES_KEY = 'bie-daalt-likes';
const galleryFigures = [...document.querySelectorAll('.gallery__figure')];

function readLikes() {
    try {
        return JSON.parse(localStorage.getItem(LIKES_KEY)) || {};
    } catch (e) {
        return {};
    }
}

function saveLikes() {
    const likes = Object.fromEntries(album.photos.map((photo) => [photo.id, photo.likes]));
    try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
    } catch (e) {}
}

const savedLikes = readLikes();
const album = new FeaturedAlbum(
    galleryFigures.map((figure, index) => ({
        id: index + 1,
        title: figure.querySelector('figcaption').textContent,
        likes: Math.max(0, Number.parseInt(savedLikes[index + 1], 10) || 0),
    })),
);

const likeItems = galleryFigures.map((figure, index) => {
    const id = index + 1;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gallery__like';

    const badge = document.createElement('span');
    badge.className = 'gallery__badge';
    badge.textContent = 'Онцлох';
    badge.hidden = true;

    figure.append(badge, button);
    button.addEventListener('click', () => {
        album.like(id);
        saveLikes();
        renderLikes();
    });
    return { id, button, badge };
});

function renderLikes() {
    const featuredIds = new Set(album.featured.filter((photo) => photo.likes > 0).map((photo) => photo.id));
    likeItems.forEach(({ id, button, badge }) => {
        const photo = album.find(id);
        button.textContent = `♥ ${photo.likes}`;
        button.setAttribute('aria-label', `${photo.title} зургийг таалах. Одоо ${photo.likes} таалагдсан`);
        badge.hidden = !featuredIds.has(id);
    });
}

renderLikes();
