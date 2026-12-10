const CATEGORY_LABEL = {
    prevention: 'Урьдчилан сэргийлэх',
    treatment: 'Эмчилгээ',
    cosmetic: 'Гоо сайхан',
    kids: 'Хүүхэд',
};

const serviceGrid = document.getElementById('service-grid');
const serviceSearch = document.getElementById('service-search');
const serviceEcho = document.getElementById('service-echo');
const tablist = document.getElementById('service-tabs');
const tabs = [...tablist.querySelectorAll('[role="tab"]')];
const serviceSelect = document.getElementById('service');

let services = [];
let activeCategory = 'all';

function visibleServices() {
    const q = serviceSearch.value.trim().toLowerCase();
    return services.filter(
        (s) =>
            (activeCategory === 'all' || s.category === activeCategory) &&
            (q === '' || s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)),
    );
}

function makeServiceCard(service, index) {
    const card = document.createElement('article');
    card.className = 'service-card';
    card.style.setProperty('--i', index);

    const badge = document.createElement('p');
    badge.className = 'service-card__badge';
    badge.textContent = CATEGORY_LABEL[service.category];

    const title = document.createElement('h3');
    title.className = 'service-card__title';
    title.textContent = service.title;

    const text = document.createElement('p');
    text.className = 'service-card__text';
    text.textContent = service.description;

    const meta = document.createElement('p');
    meta.className = 'service-card__meta';
    meta.textContent = `${formatPrice(service.price)}-өөс · ${service.minutes} минут`;

    const link = document.createElement('a');
    link.className = 'service-card__link';
    link.href = '#appointment';
    link.dataset.service = service.title;
    link.textContent = 'Цаг авах →';

    card.append(badge, title, text, meta, link);
    return card;
}

function renderServices() {
    const list = visibleServices();
    if (list.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'service-grid__empty';
        empty.textContent = 'Тохирох үйлчилгээ олдсонгүй.';
        serviceGrid.replaceChildren(empty);
    } else {
        serviceGrid.replaceChildren(...list.map(makeServiceCard));
    }
    const q = serviceSearch.value.trim();
    serviceEcho.innerHTML = q ? `«${escapeHtml(q)}» хайлтаар ${list.length} үйлчилгээ олдлоо.` : '';
}

function selectTab(index, moveFocus) {
    tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
    });
    if (moveFocus) tabs[index].focus();
    activeCategory = tabs[index].dataset.category;
    renderServices();
}

tabs.forEach((tab, i) => tab.addEventListener('click', () => selectTab(i, false)));
tablist.addEventListener('keydown', (event) => {
    const current = tabs.indexOf(document.activeElement);
    if (current === -1) return;
    const next = tabIndexFromKey(event.key, current, tabs.length);
    if (next !== current) {
        event.preventDefault();
        selectTab(next, true);
    }
});

serviceSearch.addEventListener('input', debounce(renderServices, 250));

serviceGrid.addEventListener('click', (event) => {
    const link = event.target.closest('[data-service]');
    if (link && serviceSelect) {
        serviceSelect.value = link.dataset.service;
    }
});

function showServices(list) {
    services = list;
    serviceSelect.replaceChildren(
        new Option('-- Сонгоно уу --', ''),
        ...services.map((s) => new Option(`${s.title} (${formatPrice(s.price)}-өөс)`, s.title)),
    );
    selectTab(0, false);
}

async function fetchServices() {
    const res = await withTimeout(fetch('data/services.json'), 4000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

async function loadServices() {
    serviceGrid.setAttribute('aria-busy', 'true');
    serviceEcho.textContent = 'Үйлчилгээг ачаалж байна…';
    try {
        showServices(await retry(fetchServices, { retries: 2, delay: 300 }));
        serviceEcho.textContent = '';
    } catch (err) {
        showServices(FALLBACK_SERVICES);
        serviceEcho.textContent = 'Сервертэй холбогдож чадсангүй, хадгалсан жагсаалтыг харуулж байна.';
    } finally {
        serviceGrid.setAttribute('aria-busy', 'false');
    }
}

loadServices();
