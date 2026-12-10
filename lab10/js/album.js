class Album {
    #photos = [];

    constructor(photos = []) {
        photos.forEach((photo) => this.add(photo));
    }

    get size() {
        return this.#photos.length;
    }

    get photos() {
        return structuredClone(this.#photos);
    }

    find(id) {
        const photo = this.#photos.find((p) => p.id === id);
        return photo ? structuredClone(photo) : undefined;
    }

    add(photo) {
        const maxId = this.#photos.reduce((max, p) => (p.id > max ? p.id : max), 0);
        const item = {
            likes: 0,
            tags: [],
            ...structuredClone(photo),
            id: photo.id ?? maxId + 1,
        };
        if (this.#photos.some((p) => p.id === item.id)) {
            throw new Error(`id ${item.id} давхардаж байна`);
        }
        this.#photos = [...this.#photos, item];
        return structuredClone(item);
    }

    remove(id) {
        const before = this.#photos.length;
        this.#photos = this.#photos.filter((p) => p.id !== id);
        return this.#photos.length < before;
    }

    like(id) {
        const photo = this.#photos.find((p) => p.id === id);
        if (!photo) {
            return undefined;
        }
        this.#photos = this.#photos.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p));
        return photo.likes + 1;
    }

    toJSON() {
        return { photos: this.photos };
    }

    static from(json) {
        const data = typeof json === 'string' ? JSON.parse(json) : json;
        return new this(data.photos ?? []);
    }
}

class FeaturedAlbum extends Album {
    #featured = new Set();

    constructor(photos = [], autoCount = 3) {
        super(photos);
        this.autoCount = autoCount;
    }

    feature(id) {
        if (this.find(id)) {
            this.#featured.add(id);
        }
    }

    unfeature(id) {
        this.#featured.delete(id);
    }

    get featured() {
        const manual = [...this.#featured];
        const auto = [...this.photos]
            .sort((a, b) => b.likes - a.likes)
            .slice(0, this.autoCount)
            .map((p) => p.id);
        return [...new Set([...manual, ...auto])].map((id) => this.find(id)).filter(Boolean);
    }

    remove(id) {
        this.#featured.delete(id);
        return super.remove(id);
    }
}

if (typeof module !== 'undefined') {
    module.exports = { Album, FeaturedAlbum };
}
