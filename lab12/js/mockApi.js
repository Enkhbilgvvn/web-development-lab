const TICKET_RE = /^\d{6}$/;

function createMockApi({ minDelay = 200, maxDelay = 1200, failRate = 0.1, random = Math.random, delays = null } = {}) {
    let calls = 0;
    let active = 0;
    let maxActive = 0;

    async function check(number, { signal } = {}) {
        const index = calls++;
        active++;
        maxActive = Math.max(maxActive, active);
        try {
            const wait = delays ? delays[number] ?? delays.default ?? minDelay : minDelay + Math.round(random() * (maxDelay - minDelay));
            await sleep(wait, signal);

            if (!TICKET_RE.test(number)) {
                const err = new Error('Дугаар 6 оронтой тоо байх ёстой');
                err.status = 400;
                throw err;
            }
            if (random() < failRate) {
                const err = new Error('Серверийн алдаа');
                err.status = 500;
                throw err;
            }
            const digits = [...number].map(Number);
            const sum = digits.reduce((a, b) => a + b, 0);
            const win = sum % 7 === 0;
            return { number, win, prize: win ? (digits[5] + 1) * 10000 : 0, call: index };
        } finally {
            active--;
        }
    }

    return {
        check,
        stats: () => ({ calls, maxActive }),
    };
}

if (typeof module !== 'undefined') {
    module.exports = { createMockApi, TICKET_RE };
}
