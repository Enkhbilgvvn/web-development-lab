function createLightbox(dialog) {
    const img = dialog.querySelector('img');
    const caption = dialog.querySelector('figcaption');
    const prevBtn = dialog.querySelector('[data-step="-1"]');
    const nextBtn = dialog.querySelector('[data-step="1"]');
    const closeBtn = dialog.querySelector('.lightbox__close');

    let list = [];
    let index = 0;
    let opener = null;

    function show() {
        const photo = list[index];
        img.src = photo.src;
        img.alt = photo.alt;
        caption.textContent = captionText(photo, index, list.length);
    }

    function step(delta) {
        index = stepIndex(index, delta, list.length);
        show();
    }

    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));
    closeBtn.addEventListener('click', () => dialog.close());

    dialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
    });

    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener('close', () => {
        if (opener && document.contains(opener)) opener.focus();
    });

    return {
        open(photos, startIndex, trigger) {
            list = photos;
            index = startIndex;
            opener = trigger;
            show();
            dialog.showModal();
            nextBtn.focus();
        },
    };
}
