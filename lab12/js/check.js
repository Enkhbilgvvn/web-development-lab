function normalizeTicket(value) {
    return String(value ?? '').replace(/\s+/g, '');
}

async function checkOne(raw, { api, timeout = 2000, retries = 1, retryDelay = 100, signal } = {}) {
    const number = normalizeTicket(raw);
    const started = Date.now();
    const done = (status, extra = {}) => ({ number, status, ms: Date.now() - started, ...extra });

    if (!/^\d{6}$/.test(number)) {
        return done('invalid', { message: '6 оронтой тоо оруулна уу' });
    }
    if (signal?.aborted) {
        return done('aborted', { message: 'Цуцлагдсан' });
    }

    try {
        const attempt = () => {
            const ctrl = new AbortController();
            const forward = () => ctrl.abort();
            signal?.addEventListener('abort', forward, { once: true });
            return withTimeout(api.check(number, { signal: ctrl.signal }), timeout).finally(() => {
                ctrl.abort();
                signal?.removeEventListener('abort', forward);
            });
        };
        const data = await retry(attempt, {
            retries,
            delay: retryDelay,
            signal,
            shouldRetry: (err) => err.status !== 400 && err.name !== 'TimeoutError',
        });
        return data.win
            ? done('win', { prize: data.prize, message: `Хожсон: ${data.prize.toLocaleString('en-US')}₮` })
            : done('lose', { prize: 0, message: 'Хожоогүй' });
    } catch (err) {
        if (err.name === 'AbortError' || signal?.aborted) return done('aborted', { message: 'Цуцлагдсан' });
        if (err.name === 'TimeoutError') return done('timeout', { message: err.message });
        if (err.status === 400) return done('invalid', { message: err.message });
        return done('error', { message: err.message || 'Тодорхойгүй алдаа' });
    }
}

async function mapLimit(items, limit, fn) {
    const results = new Array(items.length);
    const size = Math.max(1, Math.min(limit === Infinity ? items.length : limit, items.length || 1));
    let next = 0;

    async function worker() {
        while (next < items.length) {
            const index = next++;
            results[index] = await fn(items[index], index);
        }
    }

    await Promise.all(Array.from({ length: size }, worker));
    return results;
}

function checkMany(numbers, { limit = 3, onResult, ...options } = {}) {
    return mapLimit(numbers, limit, async (number, index) => {
        const result = await checkOne(number, options);
        onResult?.(result, index);
        return result;
    });
}

if (typeof module !== 'undefined') {
    module.exports = { normalizeTicket, checkOne, mapLimit, checkMany };
}
