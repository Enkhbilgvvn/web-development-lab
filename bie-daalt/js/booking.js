const HOURS = {
    0: null,
    1: ['09:00', '17:30'],
    2: ['09:00', '17:30'],
    3: ['09:00', '17:30'],
    4: ['09:00', '17:30'],
    5: ['09:00', '17:30'],
    6: ['10:00', '15:30'],
};
const MAX_DAYS_AHEAD = 60;

function toDateString(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y, m, d] = value.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

function validateBooking(data, now = new Date()) {
    const errors = {};
    const nameCheck = validateName(data.name);
    if (!nameCheck.valid) errors.name = nameCheck.error;

    const phoneCheck = validatePhone(data.phone);
    if (!phoneCheck.valid) errors.phone = phoneCheck.error;
    if (!data.service) errors.service = 'Үйлчилгээ сонгоно уу.';

    const date = parseDate(data.date || '');
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!date) {
        errors.date = 'Өдрөө сонгоно уу.';
    } else if (date < today) {
        errors.date = 'Өнгөрсөн өдөр сонгох боломжгүй.';
    } else if ((date - today) / 86400000 > MAX_DAYS_AHEAD) {
        errors.date = `${MAX_DAYS_AHEAD} хоногоос хойших цаг авах боломжгүй.`;
    } else if (!HOURS[date.getDay()]) {
        errors.date = 'Ням гарагт эмнэлэг амарна.';
    }

    const time = data.time || '';
    if (!/^\d{2}:\d{2}$/.test(time)) {
        errors.time = 'Цагаа сонгоно уу.';
    } else if (!errors.date) {
        const [open, last] = HOURS[date.getDay()];
        if (!/:(00|30)$/.test(time)) errors.time = 'Цаг 30 минутын алхамтай (жишээ нь 10:00, 10:30).';
        else if (time < open || time > last) errors.time = `Энэ өдөр ${open}–${last} хооронд цаг авна.`;
        else if (date.getTime() === today.getTime()) {
            const [h, m] = time.split(':').map(Number);
            if (h * 60 + m <= now.getHours() * 60 + now.getMinutes()) errors.time = 'Өнгөрсөн цаг сонгох боломжгүй.';
        }
    }
    return errors;
}

if (typeof document !== 'undefined') {
    const bookingForm = document.getElementById('booking-form');
    const dateInput = document.getElementById('date');
    const timeInput = document.getElementById('time');
    const hoursHint = document.getElementById('hours-hint');
    const bookingStatus = document.getElementById('booking-status');
    const fields = ['name', 'phone', 'service', 'date', 'time'];

    const now = new Date();
    dateInput.min = toDateString(now);
    dateInput.max = toDateString(new Date(now.getFullYear(), now.getMonth(), now.getDate() + MAX_DAYS_AHEAD));

    dateInput.addEventListener('change', () => {
        const date = parseDate(dateInput.value);
        const hours = date ? HOURS[date.getDay()] : null;
        if (date && !hours) {
            hoursHint.textContent = 'Ням гарагт эмнэлэг амарна.';
        } else if (hours) {
            timeInput.min = hours[0];
            timeInput.max = hours[1];
            hoursHint.textContent = `Энэ өдрийн цаг: ${hours[0]}–${hours[1]}, 30 минут тутамд.`;
        } else {
            hoursHint.textContent = '';
        }
    });

    function showErrors(errors) {
        fields.forEach((name) => {
            const input = bookingForm.elements[name];
            const el = document.getElementById(`${name}-error`);
            el.textContent = errors[name] || '';
            input.setAttribute('aria-invalid', String(Boolean(errors[name])));
        });
        const first = fields.find((name) => errors[name]);
        if (first) bookingForm.elements[first].focus();
    }

    function setStatus(text, type) {
        bookingStatus.textContent = text;
        bookingStatus.className = `form__status form__status--${type}`;
    }

    bookingForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(bookingForm));
        const errors = validateBooking(data);
        showErrors(errors);
        if (Object.keys(errors).length) {
            setStatus('Алдаатай талбаруудыг засна уу.', 'error');
            return;
        }

        const button = bookingForm.querySelector('button[type="submit"]');
        button.disabled = true;
        setStatus('Илгээж байна…', 'info');
        try {
            const res = await fetch(bookingForm.action, {
                method: 'POST',
                body: new FormData(bookingForm),
                headers: { Accept: 'application/json' },
            });
            const type = res.headers.get('Content-Type') || '';
            if (!type.includes('application/json')) throw new Error('no-php');
            const result = await res.json();
            if (result.ok) {
                bookingForm.reset();
                hoursHint.textContent = '';
                setStatus(`Баярлалаа, ${result.booking.name}! ${result.booking.date}-ны ${result.booking.time} цагт "${result.booking.service}" захиалга баталгаажлаа (дугаар №${result.booking.id}).`, 'success');
            } else {
                showErrors(result.errors || {});
                setStatus(result.message || 'Алдаатай талбаруудыг засна уу.', 'error');
            }
        } catch (err) {
            setStatus('Онлайн захиалга PHP сервер дээр ажиллана. Одоогоор 7000-1234 утсаар захиална уу.', 'error');
        } finally {
            button.disabled = false;
        }
    });
}

if (typeof module !== 'undefined') {
    module.exports = { validateBooking, parseDate, toDateString, HOURS };
}
