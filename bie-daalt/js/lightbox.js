const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('figcaption');
const galleryLinks = [...document.querySelectorAll('.gallery__link')];
let lightboxIndex = 0;
let lightboxOpener = null;

function showLightbox() {
    const link = galleryLinks[lightboxIndex];
    const img = link.querySelector('img');
    const caption = link.closest('figure').querySelector('figcaption').textContent;
    lightboxImg.src = link.href;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = `${caption} (${lightboxIndex + 1} / ${galleryLinks.length})`;
}

function stepLightbox(delta) {
    lightboxIndex = stepIndex(lightboxIndex, delta, galleryLinks.length);
    showLightbox();
}

galleryLinks.forEach((link, index) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        lightboxIndex = index;
        lightboxOpener = link;
        showLightbox();
        lightbox.showModal();
        lightbox.querySelector('[data-step="1"]').focus();
    });
});

lightbox.querySelector('[data-step="-1"]').addEventListener('click', () => stepLightbox(-1));
lightbox.querySelector('[data-step="1"]').addEventListener('click', () => stepLightbox(1));
lightbox.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
});
lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener('close', () => lightboxOpener?.focus());
