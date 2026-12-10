function wrapIndex(index, length) {
    if (length <= 0) return 0;
    return ((index % length) + length) % length;
}

function tabIndexFromKey(key, current, count) {
    switch (key) {
        case 'ArrowRight':
        case 'ArrowDown':
            return wrapIndex(current + 1, count);
        case 'ArrowLeft':
        case 'ArrowUp':
            return wrapIndex(current - 1, count);
        case 'Home':
            return 0;
        case 'End':
            return count - 1;
        default:
            return current;
    }
}

function stepIndex(index, delta, length) {
    return wrapIndex(index + delta, length);
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function debounce(fn, wait = 300) {
    let timer = null;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), wait);
    };
}

function formatPrice(n) {
    return `${n.toLocaleString('en-US').replace(/,/g, ' ')}₮`;
}

if (typeof module !== 'undefined') {
    module.exports = { wrapIndex, tabIndexFromKey, stepIndex, escapeHtml, debounce, formatPrice };
}
