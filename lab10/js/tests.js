const results = [];

function test(name, fn) {
    try {
        const ok = fn();
        results.push({ name, pass: ok === true, info: ok === true ? '' : String(ok) });
    } catch (e) {
        results.push({ name, pass: false, info: e.message });
    }
}

const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b) || `${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`;

const sample = () => [
    { id: 1, title: 'Кабинет', place: 'Төв', date: '2026-10-02', likes: 5, tags: ['a', 'b'] },
    { id: 2, title: 'Үзлэг', place: 'Зайсан', date: '2026-11-15', likes: 9, tags: ['b'] },
    { id: 3, title: 'Баг', place: 'Төв', date: '2026-09-20', likes: 1, tags: [] },
];

test('clamp', () => eq([clamp(5, 0, 3), clamp(-1, 0, 3), clamp(2, 0, 3)], [3, 0, 2]));
test('average', () => eq([average(1, 2, 3), average()], [2, 0]));
test('greet default', () => eq(greet(), 'Сайн байна уу, Зочин!'));
test('makeCounter', () => { const c = makeCounter(5); c.increment(); c.increment(); return eq(c.value(), 7); });
test('applyN', () => eq(applyN((x) => x * 2, 3, 1), 8));
test('compose', () => eq(compose((x) => x + 1, (x) => x * 10)(2), 21));

test('filterByTag', () => eq(filterByTag(sample(), 'b').map((p) => p.id), [1, 2]));
test('filterByPlace', () => eq(filterByPlace(sample(), 'Төв').map((p) => p.id), [1, 3]));
test('searchByTitle', () => eq(searchByTitle(sample(), '  үзл ').map((p) => p.id), [2]));
test('sortByLikes', () => eq(sortByLikes(sample()).map((p) => p.id), [2, 1, 3]));
test('sortByDate', () => eq(sortByDate(sample()).map((p) => p.id), [2, 1, 3]));
test('topLiked', () => eq(topLiked(sample(), 2).map((p) => p.id), [2, 1]));
test('uniqueTags', () => eq(uniqueTags(sample()), ['a', 'b']));
test('sortByLikes оролтыг өөрчлөхгүй', () => { const s = sample(); sortByLikes(s); return eq(s.map((p) => p.id), [1, 2, 3]); });

test('pick / omit', () => eq([pick({ a: 1, b: 2 }, 'a'), omit({ a: 1, b: 2 }, 'a')], [{ a: 1 }, { b: 2 }]));
test('merge', () => eq(merge({ a: 1 }, { b: 2 }, { a: 3 }), { a: 3, b: 2 }));
test('addTag давхардуулахгүй', () => eq(addTag(addTag(sample()[2], 'x'), 'x').tags, ['x']));
test('removeTag', () => eq(removeTag(sample()[0], 'a').tags, ['b']));
test('addTag оролтыг өөрчлөхгүй', () => { const p = sample()[0]; addTag(p, 'z'); return eq(p.tags, ['a', 'b']); });
test('describe', () => eq(describe(sample()[0]), 'Кабинет (Төв) · 5 ♥ · #a #b'));
test('groupByPlace', () => eq(Object.keys(groupByPlace(sample())), ['Төв', 'Зайсан']));
test('groupByPlaceNative = groupByPlace', () => typeof Object.groupBy !== 'function' || eq(Object.keys(groupByPlaceNative(sample())), ['Төв', 'Зайсан']));

test('Album add шинэ id, likes, tags', () => { const a = new Album(sample()); const p = a.add({ title: 'Шинэ' }); return eq([p.id, p.likes, p.tags, a.size], [4, 0, [], 4]); });
test('Album #photos гаднаас өөрчлөгдөхгүй', () => { const a = new Album(sample()); a.photos[0].likes = 999; a.photos.push({}); return eq([a.find(1).likes, a.size], [5, 3]); });
test('Album find олдохгүй', () => eq(new Album(sample()).find(42), undefined));
test('Album remove', () => { const a = new Album(sample()); return eq([a.remove(2), a.remove(2), a.size], [true, false, 2]); });
test('Album like', () => { const a = new Album(sample()); a.like(1); return eq([a.like(1), a.like(99)], [7, undefined]); });
test('Album toJSON / from', () => { const a = new Album(sample()); const b = Album.from(JSON.stringify(a)); return eq(b.photos, a.photos); });
test('FeaturedAlbum like-аар автомат онцлох', () => { const f = new FeaturedAlbum(sample(), 2); return eq(f.featured.map((p) => p.id), [2, 1]); });
test('FeaturedAlbum гараар онцлох', () => { const f = new FeaturedAlbum(sample(), 1); f.feature(3); return eq(f.featured.map((p) => p.id), [3, 2]); });

test('bugs: totalLikes', () => eq([totalLikes(sample()), totalLikes([])], [15, 0]));
test('bugs: lastPhoto', () => eq(lastPhoto(sample()).id, 3));
test('bugs: hasTag эхний элемент', () => eq(hasTag(sample()[0], 'a'), true));

test('Нэмэлт: хоосон массив', () => eq([sortByLikes([]), uniqueTags([]), topLiked([], 3), groupByPlace([])], [[], [], [], {}]));
test('Нэмэлт: хоосон цомгийн size', () => eq(new Album().size, 0));
test('Нэмэлт: давхардсан like тус бүр тоологдоно', () => { const a = new Album(sample()); a.like(3); a.like(3); return eq(a.find(3).likes, 3); });
test('Нэмэлт: зөвхөн зай бүхий хайлт бүгдийг буцаана', () => eq(searchByTitle(sample(), '    ').length, 3));
test('Нэмэлт: давхардсан id-тай add алдаа шиднэ', () => { try { new Album(sample()).add({ id: 1, title: 'x' }); return 'алдаа шидээгүй'; } catch (e) { return true; } });

const passed = results.filter((r) => r.pass).length;
if (typeof document !== 'undefined') {
    document.getElementById('summary').textContent = `${passed} / ${results.length} тест амжилттай`;
    const list = document.getElementById('results');
    results.forEach((r) => {
        const li = document.createElement('li');
        li.className = r.pass ? 'pass' : 'fail';
        li.textContent = `${r.pass ? '✔' : '✘'} ${r.name}${r.info ? ' → ' + r.info : ''}`;
        list.appendChild(li);
    });
} else {
    results.filter((r) => !r.pass).forEach((r) => console.log('FAIL', r.name, r.info));
    console.log(`${passed} / ${results.length}`);
}
