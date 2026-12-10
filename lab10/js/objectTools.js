const pick = (obj, ...keys) =>
    Object.fromEntries(keys.filter((key) => key in obj).map((key) => [key, obj[key]]));

const omit = (obj, ...keys) => {
    const copy = { ...obj };
    keys.forEach((key) => delete copy[key]);
    return copy;
};

const merge = (...objects) => objects.reduce((result, obj) => ({ ...result, ...obj }), {});

const updatePhoto = (photo, changes) => ({ ...photo, ...changes, tags: [...(changes.tags ?? photo.tags)] });

const addTag = (photo, tag) =>
    photo.tags.includes(tag) ? { ...photo, tags: [...photo.tags] } : { ...photo, tags: [...photo.tags, tag] };

const removeTag = (photo, tag) => ({ ...photo, tags: photo.tags.filter((t) => t !== tag) });

const describe = ({ title, place, likes = 0, tags = [] }) =>
    `${title} (${place}) · ${likes} ♥${tags.length ? ' · #' + tags.join(' #') : ''}`;

const groupByPlace = (photos) =>
    photos.reduce((groups, photo) => {
        const { place } = photo;
        return { ...groups, [place]: [...(groups[place] ?? []), { ...photo }] };
    }, {});

const groupByPlaceNative = (photos) => Object.groupBy(photos, ({ place }) => place);

if (typeof module !== 'undefined') {
    module.exports = { pick, omit, merge, updatePhoto, addTag, removeTag, describe, groupByPlace, groupByPlaceNative };
}
