const statNumbers = document.querySelectorAll('[data-count]');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateCount(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) {
        el.textContent = target.toLocaleString('en-US').replace(/,/g, ' ') + suffix;
        return;
    }
    const duration = 1200;
    const start = performance.now();
    function frame(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - progress) ** 3;
        el.textContent = Math.round(target * eased).toLocaleString('en-US').replace(/,/g, ' ') + suffix;
        if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                animateCount(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.6 });
    statNumbers.forEach((el) => observer.observe(el));
}
