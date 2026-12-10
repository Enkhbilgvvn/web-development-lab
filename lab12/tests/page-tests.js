(async () => {
    const out = [];
    const test = async (name, fn) => {
        try {
            await fn();
            out.push([true, name]);
        } catch (e) {
            out.push([false, `${name} → ${e.message}`]);
        }
    };
    const assert = (c, m = 'assert') => {
        if (!c) throw new Error(m);
    };

    await test('setBusy(true) form-ыг түгжиж, цуцлах товчийг харуулна', () => {
        setBusy(true);
        assert(input.disabled && submitBtn.disabled && !cancelBtn.hidden && form.getAttribute('aria-busy') === 'true');
        setBusy(false);
        assert(!input.disabled && cancelBtn.hidden);
    });

    await test('showResult хэрэглэгчийн дугаарыг textContent-ээр харуулна (XSS)', () => {
        list.replaceChildren();
        showResult({ number: '<img src=x onerror=alert(1)>', status: 'invalid', message: 'x', ms: 0 });
        assert(list.querySelector('img') === null, 'img элемент үүссэн');
        assert(list.textContent.includes('<img'), 'текст харагдахгүй байна');
    });

    await test('parseNumbers мөр, таслалаар салгаж хоосныг хасна', () => {
        const r = parseNumbers('111111, 222222\n\n 333333 ;');
        assert(JSON.stringify(r) === '["111111","222222","333333"]', JSON.stringify(r));
    });

    await test('onSubmit хоосон оролт дээр сервер дуудахгүй', async () => {
        input.value = '   ';
        const before = api.stats().calls;
        await onSubmit(new Event('submit'));
        assert(api.stats().calls === before && summary.textContent.includes('Дор хаяж'));
    });

    await test('Цуцлах товч бүх хүлээгдэж буй хүсэлтийг aborted болгоно', async () => {
        input.value = Array(6).fill('123457').join('\n');
        limitSelect.value = '1';
        const run = onSubmit(new Event('submit'));
        await sleep(50);
        cancelBtn.click();
        await run;
        const statuses = [...list.querySelectorAll('.result')].map((li) => li.className);
        assert(statuses.length === 6, String(statuses.length));
        assert(statuses.some((c) => c.includes('aborted')), 'aborted алга');
        assert(!submitBtn.disabled, 'busy-гаас гараагүй');
    });

    const passed = out.filter(([ok]) => ok).length;
    document.getElementById('test-summary').textContent = `${passed} / ${out.length} тест амжилттай`;
    const ul = document.getElementById('test-results');
    out.forEach(([ok, name]) => {
        const li = document.createElement('li');
        li.className = 'result ' + (ok ? 'result--win' : 'result--error');
        li.textContent = `${ok ? '✔' : '✘'} ${name}`;
        ul.appendChild(li);
    });
})();
