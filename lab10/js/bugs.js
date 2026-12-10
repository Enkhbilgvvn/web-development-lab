const totalLikes = (photos) => photos.reduce((sum, photo) => sum + photo.likes, 0);

const lastPhoto = (photos) => photos[photos.length - 1];

const hasTag = (photo, tag) => photo.tags.indexOf(tag) !== -1;

if (typeof module !== 'undefined') {
    module.exports = { totalLikes, lastPhoto, hasTag };
}
