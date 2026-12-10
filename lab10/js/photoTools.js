const normalize = (text) => String(text).trim().toLowerCase();

const filterByTag = (photos, tag) =>
    tag ? photos.filter((photo) => photo.tags.includes(tag)) : [...photos];

const filterByPlace = (photos, place) =>
    place ? photos.filter((photo) => photo.place === place) : [...photos];

const searchByTitle = (photos, query) => {
    const q = normalize(query ?? '');
    return q === '' ? [...photos] : photos.filter((photo) => normalize(photo.title).includes(q));
};

const sortByLikes = (photos) => [...photos].sort((a, b) => b.likes - a.likes);

const sortByDate = (photos) => [...photos].sort((a, b) => b.date.localeCompare(a.date));

const sortByTitle = (photos) => [...photos].sort((a, b) => a.title.localeCompare(b.title, 'mn'));

const topLiked = (photos, n = 3) => sortByLikes(photos).slice(0, n);

const uniqueTags = (photos) => [...new Set(photos.flatMap((photo) => photo.tags))].sort((a, b) => a.localeCompare(b, 'mn'));

if (typeof module !== 'undefined') {
    module.exports = { filterByTag, filterByPlace, searchByTitle, sortByLikes, sortByDate, sortByTitle, topLiked, uniqueTags };
}
