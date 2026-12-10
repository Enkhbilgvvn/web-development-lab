const path = require('path');
const js = (f) => require(path.join(__dirname, '..', 'js', f));
Object.assign(globalThis, js('async.js'));
Object.assign(globalThis, js('mockApi.js'));
Object.assign(globalThis, js('check.js'));

const tests = [];
const test = (group, name, fn) => tests.push({ group, name, fn });
const assert = (cond, msg = 'assert') => {
    if (!cond) throw new Error(msg);
};
const eq = (a, b) => {
    const A = JSON.stringify(a);
    const B = JSON.stringify(b);
    if (A !== B) throw new Error(`${A} ≠ ${B}`);
};
const rejects = async (promise, name) => {
    try {
        await promise;
    } catch (e) {
        if (name && e.name !== name) throw new Error(`${e.name} ≠ ${name}`);
        return e;
    }
    throw new Error('rejects хүлээсэн боловч resolve боллоо');
};
const now = () => Date.now();
const fixedApi = (opts = {}) => createMockApi({ failRate: 0, random: () => 0.5, minDelay: 10, maxDelay: 10, ...opts });

test(1, 'sleep хүлээнэ', async () => { const t = now(); await sleep(50); assert(now() - t >= 45); });
test(1, 'sleep 0 мс', async () => { await sleep(0); });
test(1, 'sleep undefined буцаана', async () => eq(await sleep(1), undefined));
test(1, 'sleep урьдчилан цуцлагдсан signal', async () => { const c = new AbortController(); c.abort(); await rejects(sleep(10, c.signal), 'AbortError'); });
test(1, 'sleep явцад цуцлагдана', async () => { const c = new AbortController(); setTimeout(() => c.abort(), 10); const t = now(); await rejects(sleep(500, c.signal), 'AbortError'); assert(now() - t < 200); });
test(1, 'withTimeout амжилттай', async () => eq(await withTimeout(Promise.resolve(5), 50), 5));
test(1, 'withTimeout хугацаа хэтэрнэ', async () => { await rejects(withTimeout(sleep(200), 30), 'TimeoutError'); });
test(1, 'withTimeout анхны алдааг дамжуулна', async () => { const e = await rejects(withTimeout(Promise.reject(new Error('x')), 50)); eq(e.message, 'x'); });
test(1, 'withTimeout timer-ээ цэвэрлэнэ', async () => { const t = now(); await withTimeout(sleep(5), 1000); assert(now() - t < 100); });
test(1, 'retry эхний удаад амжилттай', async () => { let n = 0; eq(await retry(async () => (n++, 'ok')), 'ok'); eq(n, 1); });
test(1, 'retry 2 удаа унаад 3 дахь нь амжилттай', async () => { let n = 0; eq(await retry(async () => { if (++n < 3) throw new Error('x'); return n; }, { retries: 2, delay: 1 }), 3); });
test(1, 'retry оролдлого дуусахад алдаа шиднэ', async () => { let n = 0; await rejects(retry(async () => { n++; throw new Error('x'); }, { retries: 2, delay: 1 })); eq(n, 3); });
test(1, 'retry AbortError дээр дахин оролдохгүй', async () => { let n = 0; await rejects(retry(async () => { n++; throw abortError(); }, { retries: 3, delay: 1 }), 'AbortError'); eq(n, 1); });
test(1, 'retry shouldRetry false бол зогсоно', async () => { let n = 0; await rejects(retry(async () => { n++; throw new Error('x'); }, { retries: 3, delay: 1, shouldRetry: () => false })); eq(n, 1); });
test(1, 'retry attempt дугаар дамжуулна', async () => { const seen = []; await rejects(retry(async (a) => { seen.push(a); throw new Error('x'); }, { retries: 2, delay: 1 })); eq(seen, [0, 1, 2]); });

test(2, 'checkOne хожсон', async () => { const r = await checkOne('700000', { api: fixedApi() }); eq([r.status, r.prize], ['win', 10000]); });
test(2, 'checkOne хожоогүй', async () => eq((await checkOne('123457', { api: fixedApi() })).status, 'lose'));
test(2, 'checkOne 5 оронтой → invalid', async () => eq((await checkOne('12345', { api: fixedApi() })).status, 'invalid'));
test(2, 'checkOne үсэгтэй → invalid', async () => eq((await checkOne('12a456', { api: fixedApi() })).status, 'invalid'));
test(2, 'checkOne хоосон → invalid', async () => eq((await checkOne('', { api: fixedApi() })).status, 'invalid'));
test(2, 'checkOne invalid үед сервер дуудахгүй', async () => { const api = fixedApi(); await checkOne('abc', { api }); eq(api.stats().calls, 0); });
test(2, 'checkOne зайг арилгана', async () => eq((await checkOne(' 123 456 ', { api: fixedApi() })).number, '123456'));
test(2, 'checkOne timeout', async () => eq((await checkOne('123456', { api: fixedApi({ minDelay: 300, maxDelay: 300 }), timeout: 30, retries: 0 })).status, 'timeout'));
test(2, 'checkOne серверийн алдаа → error', async () => eq((await checkOne('123456', { api: fixedApi({ failRate: 1 }), retries: 1, retryDelay: 1 })).status, 'error'));
test(2, 'checkOne алдааны дараа retry хийнэ', async () => { const api = fixedApi({ failRate: 1 }); await checkOne('123456', { api, retries: 2, retryDelay: 1 }); eq(api.stats().calls, 3); });
test(2, 'checkOne цуцлагдсан → aborted', async () => { const c = new AbortController(); setTimeout(() => c.abort(), 5); eq((await checkOne('123456', { api: fixedApi({ minDelay: 200, maxDelay: 200 }), signal: c.signal })).status, 'aborted'); });
test(2, 'checkOne хэзээ ч шидэхгүй', async () => { const bad = { check: () => { throw new TypeError('boom'); } }; eq((await checkOne('123456', { api: bad, retries: 0 })).status, 'error'); });

test(2, 'checkOne timeout дээр дахин оролдохгүй', async () => { const api = fixedApi({ minDelay: 100, maxDelay: 100 }); await checkOne('123456', { api, timeout: 20, retries: 3 }); eq(api.stats().calls, 1); });
test(2, 'checkOne хугацааг ms-ээр хэмжинэ', async () => { const r = await checkOne('123456', { api: fixedApi({ minDelay: 40, maxDelay: 40 }) }); assert(r.ms >= 35 && r.ms < 200, String(r.ms)); });
test(3, 'mapLimit дарааллыг хадгална', async () => eq(await mapLimit([30, 10, 20], 3, async (ms, i) => (await sleep(ms), i)), [0, 1, 2]));
test(3, 'mapLimit хоосон массив', async () => eq(await mapLimit([], 3, async (x) => x), []));
test(3, 'mapLimit limit-ээс хэтрэхгүй', async () => { let a = 0, m = 0; await mapLimit([1, 2, 3, 4, 5, 6, 7], 3, async () => { a++; m = Math.max(m, a); await sleep(10); a--; }); eq(m, 3); });
test(3, 'mapLimit limit 1 = дараалан', async () => { let a = 0, m = 0; await mapLimit([1, 2, 3], 1, async () => { a++; m = Math.max(m, a); await sleep(5); a--; }); eq(m, 1); });
test(3, 'mapLimit Infinity = бүгд зэрэг', async () => { let a = 0, m = 0; await mapLimit([1, 2, 3, 4], Infinity, async () => { a++; m = Math.max(m, a); await sleep(5); a--; }); eq(m, 4); });
test(3, 'mapLimit limit > урт', async () => eq(await mapLimit([1, 2], 10, async (x) => x * 2), [2, 4]));
test(3, 'mapLimit index дамжуулна', async () => eq(await mapLimit(['a', 'b'], 2, async (x, i) => `${x}${i}`), ['a0', 'b1']));
test(3, 'mapLimit алдаа дамжуулна', async () => { await rejects(mapLimit([1], 1, async () => { throw new Error('x'); })); });
test(3, 'mapLimit 1 дараалан хугацаа ≈ нийлбэр', async () => { const t = now(); await mapLimit([30, 30, 30], 1, (ms) => sleep(ms)); assert(now() - t >= 85); });
test(3, 'mapLimit зэрэг хугацаа ≈ хамгийн их', async () => { const t = now(); await mapLimit([30, 30, 30], 3, (ms) => sleep(ms)); assert(now() - t < 80); });
test(3, 'checkMany бүх үр дүн', async () => eq((await checkMany(['123457', '700000', 'x'], { api: fixedApi() })).map((r) => r.status), ['lose', 'win', 'invalid']));
test(3, 'checkMany onResult дуудна', async () => { const seen = []; await checkMany(['123456', '700000'], { api: fixedApi(), onResult: (r, i) => seen.push(i) }); eq(seen.sort(), [0, 1]); });
test(3, 'checkMany limit сервер дээр хэтрэхгүй', async () => { const api = fixedApi({ minDelay: 20, maxDelay: 20 }); await checkMany(Array(8).fill('123456'), { api, limit: 3 }); eq(api.stats().maxActive, 3); });
test(3, 'checkMany limit 1 → maxActive 1', async () => { const api = fixedApi(); await checkMany(['111111', '222222', '333333'], { api, limit: 1 }); eq(api.stats().maxActive, 1); });
test(3, 'checkMany цуцлах → бүгд aborted', async () => { const c = new AbortController(); setTimeout(() => c.abort(), 10); const r = await checkMany(Array(5).fill('123456'), { api: fixedApi({ minDelay: 200, maxDelay: 200 }), limit: 2, signal: c.signal }); assert(r.every((x) => x.status === 'aborted')); });
test(3, 'checkMany хэзээ ч шидэхгүй', async () => { const r = await checkMany(['123456', 'bad'], { api: { check: () => Promise.reject(new Error('x')) }, retries: 0 }); eq(r.map((x) => x.status), ['error', 'invalid']); });

(async () => {
    let passed = 0;
    for (const t of tests) {
        try {
            await t.fn();
            passed++;
            console.log(`  ✔ [${t.group}] ${t.name}`);
        } catch (e) {
            console.log(`  ✘ [${t.group}] ${t.name} → ${e.message}`);
        }
    }
    console.log(`\n${passed} / ${tests.length} тест амжилттай`);
    process.exitCode = passed === tests.length ? 0 : 1;
})();
