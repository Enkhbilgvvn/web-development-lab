function createCounter(start = 0) {
    let count = start;
    return {
        increment() {
            count += 1;
            return count;
        },
        decrement() {
            count -= 1;
            return count;
        },
        get value() {
            return count;
        },
    };
}

function toggleInSet(set, item) {
    const next = new Set(set);
    if (next.has(item)) {
        next.delete(item);
    } else {
        next.add(item);
    }
    return next;
}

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

function filterByTab(photos, tab) {
    if (!tab || tab === 'all') return [...photos];
    return photos.filter((photo) => photo.category === tab);
}

function stepIndex(index, delta, length) {
    return wrapIndex(index + delta, length);
}

function captionText(photo, index, length) {
    return `${photo.title} — ${photo.place} (${index + 1} / ${length})`;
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

if (typeof module !== 'undefined') {
    module.exports = { createCounter, toggleInSet, wrapIndex, tabIndexFromKey, filterByTab, stepIndex, captionText, escapeHtml, debounce };
}
