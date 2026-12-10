const samples = [42, 3.14, '42', '', true, null, undefined, [1, 2], { a: 1 }, NaN];

const typeRows = samples.map((value) => ({
    утга: typeof value === 'string' ? `'${value}'` : Array.isArray(value) ? `[${value}]` : String(value),
    typeof: typeof value,
}));
console.table(typeRows);

const conversions = [
    { илэрхийлэл: "'5' + 3", үр_дүн: '5' + 3 },
    { илэрхийлэл: "'5' - 3", үр_дүн: '5' - 3 },
    { илэрхийлэл: "Number('12px')", үр_дүн: Number('12px') },
    { илэрхийлэл: "parseInt('12px')", үр_дүн: parseInt('12px', 10) },
    { илэрхийлэл: "Boolean('')", үр_дүн: Boolean('') },
    { илэрхийлэл: "Boolean('0')", үр_дүн: Boolean('0') },
    { илэрхийлэл: '0 == false', үр_дүн: 0 == false },
    { илэрхийлэл: '0 === false', үр_дүн: 0 === false },
    { илэрхийлэл: 'null == undefined', үр_дүн: null == undefined },
    { илэрхийлэл: 'typeof null', үр_дүн: typeof null },
];
console.table(conversions);

const floatSum = 0.1 + 0.2;
console.log('0.1 + 0.2 =', floatSum);
console.log('0.1 + 0.2 === 0.3 →', floatSum === 0.3);
console.log('Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON →', Math.abs(floatSum - 0.3) < Number.EPSILON);
console.log('(0.1 + 0.2).toFixed(2) =', floatSum.toFixed(2));

function renderTable(target, rows) {
    const table = document.createElement('table');
    const head = table.createTHead().insertRow();
    Object.keys(rows[0]).forEach((key) => {
        const th = document.createElement('th');
        th.textContent = key;
        head.appendChild(th);
    });
    const body = table.createTBody();
    rows.forEach((row) => {
        const tr = body.insertRow();
        Object.values(row).forEach((value) => {
            tr.insertCell().textContent = String(value);
        });
    });
    target.appendChild(table);
}

const out = document.getElementById('experiments');
if (out) {
    renderTable(out, typeRows);
    renderTable(out, conversions);
    const p = document.createElement('p');
    p.textContent = `0.1 + 0.2 = ${floatSum} → 0.3-тай тэнцүү эсэх: ${floatSum === 0.3}`;
    out.appendChild(p);
}
