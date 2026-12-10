const results = [];

function test(name, actual, expected) {
    const pass = JSON.stringify(actual) === JSON.stringify(expected);
    results.push({ name, pass, actual, expected });
}

test('sumTo(5) = 15', sumTo(5), 15);
test('sumTo(0) = 0', sumTo(0), 0);
test('factorial(5) = 120', factorial(5), 120);
test('factorial(0) = 1', factorial(0), 1);
test('isPrime(2)', isPrime(2), true);
test('isPrime(97)', isPrime(97), true);
test('isPrime(1) = false', isPrime(1), false);
test('isPrime(91) = false', isPrime(91), false);
test('fizzBuzz(5)', fizzBuzz(5), [1, 2, 'Fizz', 4, 'Buzz']);
test('fizzBuzz(15)[14] = FizzBuzz', fizzBuzz(15)[14], 'FizzBuzz');
test("countVowels('Hello')", countVowels('Hello'), 2);
test("countVowels('Монгол')", countVowels('Монгол'), 2);
test("isPalindrome('Level')", isPalindrome('Level'), true);
test("isPalindrome('Тэрэт')", isPalindrome('Тэрэт'), true);
test("isPalindrome('never odd or even')", isPalindrome('never odd or even'), true);
test("isPalindrome('abc') = false", isPalindrome('abc'), false);
test('maxOf([3, 9, -2, 7])', maxOf([3, 9, -2, 7]), 9);
test('maxOf([-5, -1])', maxOf([-5, -1]), -1);
test('maxOf([]) = undefined', maxOf([]), undefined);
test('digitSum(1234) = 10', digitSum(1234), 10);
test('digitSum(-48) = 12', digitSum(-48), 12);

test("validateName('  Бат  ')", validateName('  Бат  ').valid, true);
test("validateName('Б')", validateName('Б').valid, false);
test("validateName('Bat2')", validateName('Bat2').valid, false);
test("validateName('   ')", validateName('   ').valid, false);
test("validateEmail('bat@mail.mn')", validateEmail('bat@mail.mn').valid, true);
test("validateEmail('bat@mail')", validateEmail('bat@mail').valid, false);
test("validateEmail('ba t@mail.mn')", validateEmail('ba t@mail.mn').valid, false);
test("validatePassword('нууц1234')", validatePassword('нууц1234').valid, true);
test("validatePassword('abcdefgh')", validatePassword('abcdefgh').valid, false);
test("validatePassword('abc 12345')", validatePassword('abc 12345').valid, false);
test("validatePassword('abc123')", validatePassword('abc123').valid, false);
test('validateMessage(9 тэмдэгт)', validateMessage('123456789').valid, false);
test('validateMessage(10 тэмдэгт)', validateMessage('  1234567890  ').valid, true);
test('validateMessage(501 тэмдэгт)', validateMessage('a'.repeat(501)).valid, false);

const passed = results.filter((r) => r.pass).length;

if (typeof document !== 'undefined') {
    document.getElementById('summary').textContent = `${passed} / ${results.length} тест амжилттай`;
    const list = document.getElementById('results');
    results.forEach((r) => {
        const li = document.createElement('li');
        li.className = r.pass ? 'pass' : 'fail';
        li.textContent = `${r.pass ? '✔' : '✘'} ${r.name}` + (r.pass ? '' : ` → ${JSON.stringify(r.actual)}, хүлээсэн ${JSON.stringify(r.expected)}`);
        list.appendChild(li);
    });
} else {
    results.filter((r) => !r.pass).forEach((r) => console.log('FAIL', r.name, r.actual, r.expected));
    console.log(`${passed} / ${results.length}`);
}
