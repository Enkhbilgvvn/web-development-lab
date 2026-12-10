const clamp = (n, min, max) => (n < min ? min : n > max ? max : n);

const average = (...nums) => (nums.length === 0 ? 0 : nums.reduce((sum, n) => sum + n, 0) / nums.length);

const greet = (name = 'Зочин') => `Сайн байна уу, ${name}!`;

const makeCounter = (start = 0) => {
    let count = start;
    return {
        increment: () => ++count,
        decrement: () => --count,
        value: () => count,
        reset: () => (count = start),
    };
};

const applyN = (fn, n, x) => (n <= 0 ? x : applyN(fn, n - 1, fn(x)));

const compose = (f, g) => (x) => f(g(x));

if (typeof module !== 'undefined') {
    module.exports = { clamp, average, greet, makeCounter, applyN, compose };
}
