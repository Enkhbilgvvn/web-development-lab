const results = [];
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b) || `${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`;
function test(name, fn) {
    try {
        const r = fn();
        results.push({ name, pass: r === true, info: r === true ? '' : String(r) });
    } catch (e) {
        results.push({ name, pass: false, info: e.message });
    }
}

const sample = [
    { id: 1, title: 'A', place: 'X', category: 'cabinet' },
    { id: 2, title: 'B', place: 'Y', category: 'team' },
    { id: 3, title: 'C', place: 'X', category: 'cabinet' },
];

test('createCounter closure', () => { const a = createCounter(); const b = createCounter(10); a.increment(); a.increment(); b.decrement(); return eq([a.value, b.value], [2, 9]); });
test('toggleInSet нэмнэ', () => eq([...toggleInSet(new Set([1]), 2)], [1, 2]));
test('toggleInSet хасна', () => eq([...toggleInSet(new Set([1, 2]), 1)], [2]));
test('toggleInSet оролтыг өөрчлөхгүй', () => { const s = new Set([1]); toggleInSet(s, 1); return eq([...s], [1]); });
test('wrapIndex', () => eq([wrapIndex(3, 3), wrapIndex(-1, 3), wrapIndex(1, 3), wrapIndex(5, 0)], [0, 2, 1, 0]));
test('tabIndexFromKey сумнууд', () => eq([tabIndexFromKey('ArrowRight', 3, 4), tabIndexFromKey('ArrowLeft', 0, 4)], [0, 3]));
test('tabIndexFromKey Home/End/бусад', () => eq([tabIndexFromKey('Home', 2, 4), tabIndexFromKey('End', 0, 4), tabIndexFromKey('a', 2, 4)], [0, 3, 2]));
test('filterByTab', () => eq([filterByTab(sample, 'cabinet').map((p) => p.id), filterByTab(sample, 'all').length], [[1, 3], 3]));
test('stepIndex', () => eq([stepIndex(2, 1, 3), stepIndex(0, -1, 3), stepIndex(1, 1, 3)], [0, 2, 2]));
test('captionText', () => eq(captionText(sample[1], 1, 3), 'B — Y (2 / 3)'));
test('escapeHtml', () => eq(escapeHtml(`<img src=x onerror="alert('x')">&`), '&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;'));
test('escapeHtml энгийн текст', () => eq(escapeHtml('Сайн уу'), 'Сайн уу'));

const asyncTests = new Promise((resolve) => {
    let calls = 0;
    let last = null;
    const d = debounce((v) => { calls += 1; last = v; }, 50);
    d(1); d(2); d(3);
    setTimeout(() => {
        test('debounce зөвхөн сүүлийнхийг нэг удаа дуудна', () => eq([calls, last], [1, 3]));
        resolve();
    }, 120);
});

asyncTests.then(() => {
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
});
