const path = require('path');
const js = (f) => require(path.join(__dirname, '..', 'js', f));
Object.assign(globalThis, js('async.js'));
Object.assign(globalThis, js('mockApi.js'));
Object.assign(globalThis, js('check.js'));

const delays = { '111111': 400, '222222': 800, '333333': 600, '444444': 1000, '555555': 500 };
const numbers = Object.keys(delays);

function theory(limit) {
    const ms = numbers.map((n) => delays[n]);
    const free = Array(Math.min(limit, ms.length)).fill(0);
    ms.forEach((d) => {
        const i = free.indexOf(Math.min(...free));
        free[i] += d;
    });
    return Math.max(...free);
}

(async () => {
    const rows = [];
    for (const [label, limit] of [['Дараалан (1)', 1], ['3-аар', 3], ['Бүгд зэрэг (5)', 5]]) {
        const api = createMockApi({ delays, failRate: 0, random: () => 0.5 });
        const t = Date.now();
        await checkMany(numbers, { api, limit, timeout: 5000 });
        rows.push({ арга: label, онол_мс: theory(limit), хэмжсэн_мс: Date.now() - t, зэрэг_хүсэлт: api.stats().maxActive });
    }
    console.table(rows);
})();
