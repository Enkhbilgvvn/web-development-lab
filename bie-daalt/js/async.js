function abortError() {
    const err = new Error('Цуцлагдсан');
    err.name = 'AbortError';
    return err;
}

function timeoutError(ms) {
    const err = new Error(`${ms} мс-д хариу ирсэнгүй`);
    err.name = 'TimeoutError';
    return err;
}

function sleep(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(abortError());
            return;
        }
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, ms);
        function onAbort() {
            clearTimeout(timer);
            reject(abortError());
        }
        signal?.addEventListener('abort', onAbort, { once: true });
    });
}

function withTimeout(promise, ms) {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(timeoutError(ms)), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function retry(fn, { retries = 2, delay = 100, signal, shouldRetry = () => true } = {}) {
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        if (signal?.aborted) throw abortError();
        try {
            return await fn(attempt);
        } catch (err) {
            lastError = err;
            if (err.name === 'AbortError' || attempt === retries || !shouldRetry(err)) {
                throw err;
            }
            await sleep(delay * 2 ** attempt, signal);
        }
    }
    throw lastError;
}

if (typeof module !== 'undefined') {
    module.exports = { sleep, withTimeout, retry, abortError, timeoutError };
}
