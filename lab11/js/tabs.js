function initTabs(tablist, onChange) {
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];

    function select(index, moveFocus) {
        tabs.forEach((tab, i) => {
            const selected = i === index;
            tab.setAttribute('aria-selected', String(selected));
            tab.tabIndex = selected ? 0 : -1;
        });
        if (moveFocus) tabs[index].focus();
        onChange(tabs[index].dataset.tab);
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(i, false));
    });

    tablist.addEventListener('keydown', (event) => {
        const current = tabs.indexOf(document.activeElement);
        if (current === -1) return;
        const next = tabIndexFromKey(event.key, current, tabs.length);
        if (next !== current) {
            event.preventDefault();
            select(next, true);
        }
    });

    select(0, false);
}
