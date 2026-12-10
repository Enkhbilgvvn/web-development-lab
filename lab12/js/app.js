const form = document.getElementById('check-form');
const input = document.getElementById('numbers');
const limitSelect = document.getElementById('limit');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const list = document.getElementById('results');
const summary = document.getElementById('summary');

const api = createMockApi({ failRate: 0.15 });
let controller = null;

const STATUS_LABEL = {
    win: 'Хожсон',
    lose: 'Хожоогүй',
    invalid: 'Буруу дугаар',
    timeout: 'Хугацаа хэтэрсэн',
    error: 'Алдаа',
    aborted: 'Цуцлагдсан',
};

function setBusy(busy) {
    form.setAttribute('aria-busy', String(busy));
    input.disabled = busy;
    limitSelect.disabled = busy;
    submitBtn.disabled = busy;
    submitBtn.textContent = busy ? 'Шалгаж байна…' : 'Шалгах';
    cancelBtn.hidden = !busy;
}

function showResult(result) {
    const li = document.createElement('li');
    li.className = `result result--${result.status}`;

    const num = document.createElement('span');
    num.className = 'result__number';
    num.textContent = result.number || '(хоосон)';

    const badge = document.createElement('span');
    badge.className = 'result__badge';
    badge.textContent = STATUS_LABEL[result.status];

    const msg = document.createElement('span');
    msg.className = 'result__msg';
    msg.textContent = `${result.message} · ${result.ms} мс`;

    li.append(num, badge, msg);
    list.appendChild(li);
}

function parseNumbers(text) {
    return text
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter((s) => s !== '');
}

async function onSubmit(event) {
    event.preventDefault();
    const numbers = parseNumbers(input.value);
    if (numbers.length === 0) {
        summary.textContent = 'Дор хаяж нэг дугаар оруулна уу.';
        input.focus();
        return;
    }

    list.replaceChildren();
    summary.textContent = '';
    controller = new AbortController();
    setBusy(true);
    cancelBtn.focus();

    const limit = limitSelect.value === 'all' ? Infinity : Number(limitSelect.value);
    const started = performance.now();
    const results = await checkMany(numbers, {
        api,
        limit,
        timeout: 1500,
        retries: 1,
        signal: controller.signal,
        onResult: showResult,
    });
    const elapsed = Math.round(performance.now() - started);

    const count = (s) => results.filter((r) => r.status === s).length;
    summary.textContent =
        `${numbers.length} дугаар, ${elapsed} мс. ` +
        `Хожсон ${count('win')}, хожоогүй ${count('lose')}, буруу ${count('invalid')}, ` +
        `хугацаа хэтэрсэн ${count('timeout')}, алдаа ${count('error')}, цуцлагдсан ${count('aborted')}.`;

    controller = null;
    setBusy(false);
    submitBtn.focus();
}

form.addEventListener('submit', onSubmit);
cancelBtn.addEventListener('click', () => controller?.abort());

document.getElementById('sample-btn').addEventListener('click', () => {
    input.value = ['123457', '700000', '12a456', '482913', '999999', '000007', '31415'].join('\n');
});
