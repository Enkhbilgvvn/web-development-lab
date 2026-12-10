const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const DATA = path.join(ROOT, 'data', 'photos.json');
const SEED = path.join(ROOT, 'data', 'photos.seed.json');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg' };

if (!fs.existsSync(DATA)) fs.copyFileSync(SEED, DATA);

const readPhotos = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
const writePhotos = (photos) => fs.writeFileSync(DATA, JSON.stringify(photos, null, 4));
const norm = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

function send(res, status, body, headers = {}) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
    res.end(body === null ? undefined : JSON.stringify(body));
}

function readBody(req) {
    return new Promise((resolve) => {
        let raw = '';
        req.on('data', (c) => (raw += c));
        req.on('end', () => {
            try {
                resolve(raw ? JSON.parse(raw) : null);
            } catch {
                resolve(null);
            }
        });
    });
}

async function api(req, res, url) {
    const like = url.pathname.match(/^\/api\/photos\/(\d+)\/like$/);
    if (url.pathname === '/api/photos' && req.method === 'GET') {
        const all = readPhotos();
        const q = norm(url.searchParams.get('q'));
        const tag = norm(url.searchParams.get('tag'));
        const per = Math.min(50, Math.max(1, Number(url.searchParams.get('per')) || 6));
        let list = all.filter((p) => (!tag || p.tags.includes(tag)) && (!q || norm(`${p.title} ${p.place}`).includes(q)));
        list.sort(url.searchParams.get('sort') === 'likes' ? (a, b) => b.likes - a.likes : (a, b) => a.title.localeCompare(b.title, 'mn'));
        const pages = Math.max(1, Math.ceil(list.length / per));
        const page = Math.min(pages, Math.max(1, Number(url.searchParams.get('page')) || 1));
        const tags = [...new Set(all.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b, 'mn'));
        return send(res, 200, { items: list.slice((page - 1) * per, page * per), page, pages, total: list.length, perPage: per, tags });
    }
    if (url.pathname === '/api/photos' && req.method === 'POST') {
        const body = await readBody(req);
        const title = String(body?.title ?? '').trim();
        const place = String(body?.place ?? '').trim();
        const errors = {};
        if (title.length < 2 || title.length > 60) errors.title = 'Гарчиг 2–60 тэмдэгт байна.';
        if (place.length < 2 || place.length > 60) errors.place = 'Салбар 2–60 тэмдэгт байна.';
        if (Object.keys(errors).length) return send(res, 422, { errors });
        const photos = readPhotos();
        const tags = [...new Set(String(body.tags ?? '').split(',').map(norm).filter(Boolean))].slice(0, 5);
        const photo = { id: Math.max(0, ...photos.map((p) => p.id)) + 1, title, place, tags, likes: 0, src: 'img/photo1.jpg' };
        writePhotos([...photos, photo]);
        return send(res, 201, photo, { Location: `/api/photos/${photo.id}` });
    }
    if (like && req.method === 'POST') {
        const photos = readPhotos();
        const photo = photos.find((p) => p.id === Number(like[1]));
        if (!photo) return send(res, 404, { error: 'Зураг олдсонгүй' });
        photo.likes += 1;
        writePhotos(photos);
        return send(res, 200, { id: photo.id, likes: photo.likes });
    }
    return send(res, 404, { error: 'Хаяг олдсонгүй' });
}

http
    .createServer(async (req, res) => {
        const url = new URL(req.url, `http://localhost:${PORT}`);
        if (url.pathname.startsWith('/api/')) return api(req, res, url);
        const file = path.join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname);
        if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
            res.writeHead(404);
            return res.end('Олдсонгүй');
        }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
        fs.createReadStream(file).pipe(res);
    })
    .listen(PORT, () => console.log(`Node сервер: http://localhost:${PORT}`));
