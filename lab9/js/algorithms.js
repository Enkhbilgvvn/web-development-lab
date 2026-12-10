function sumTo(n) {
    let total = 0;
    for (let i = 1; i <= n; i++) {
        total += i;
    }
    return total;
}

function factorial(n) {
    if (n < 0 || n % 1 !== 0) {
        return NaN;
    }
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

function isPrime(n) {
    if (n < 2 || n % 1 !== 0) {
        return false;
    }
    for (let i = 2; i * i <= n; i++) {
        if (n % i === 0) {
            return false;
        }
    }
    return true;
}

function fizzBuzz(n) {
    const result = [];
    for (let i = 1; i <= n; i++) {
        if (i % 15 === 0) {
            result[result.length] = 'FizzBuzz';
        } else if (i % 3 === 0) {
            result[result.length] = 'Fizz';
        } else if (i % 5 === 0) {
            result[result.length] = 'Buzz';
        } else {
            result[result.length] = i;
        }
    }
    return result;
}

const VOWELS = 'aeiouAEIOUаэиоуөүяеёюАЭИОУӨҮЯЕЁЮ';

function isVowel(ch) {
    for (let i = 0; i < VOWELS.length; i++) {
        if (VOWELS[i] === ch) {
            return true;
        }
    }
    return false;
}

function countVowels(str) {
    let count = 0;
    for (let i = 0; i < str.length; i++) {
        if (isVowel(str[i])) {
            count++;
        }
    }
    return count;
}

function lowerChar(ch) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCharCode(code + 32);
    if (code >= 0x410 && code <= 0x42f) return String.fromCharCode(code + 32);
    if (ch === 'Ё') return 'ё';
    if (ch === 'Ө') return 'ө';
    if (ch === 'Ү') return 'ү';
    return ch;
}

function isPalindrome(str) {
    let left = 0;
    let right = str.length - 1;
    while (left < right) {
        if (str[left] === ' ') {
            left++;
        } else if (str[right] === ' ') {
            right--;
        } else {
            if (lowerChar(str[left]) !== lowerChar(str[right])) {
                return false;
            }
            left++;
            right--;
        }
    }
    return true;
}

function maxOf(arr) {
    if (arr.length === 0) {
        return undefined;
    }
    let max = arr[0];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
    }
    return max;
}

function digitSum(n) {
    let num = n < 0 ? -n : n;
    let sum = 0;
    while (num > 0) {
        sum += num % 10;
        num = (num - (num % 10)) / 10;
    }
    return sum;
}

if (typeof module !== 'undefined') {
    module.exports = { sumTo, factorial, isPrime, fizzBuzz, countVowels, isPalindrome, maxOf, digitSum };
}
