const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const ts = require('typescript');

// Load the project's TypeScript modules without a separate test framework or build output.
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    fileName: filename,
    compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.CommonJS },
  });
  module._compile(outputText, filename);
};
const { simulateGuessing, formatDuration, formatPossibilities, characterSets, guessRates } = require('../utils/guessing.ts');
const { calculateStrength, getImprovedExample } = require('../utils/scoring.ts');
const { randomIndex } = require('../utils/random.ts');
const {
  CHALLENGE_PASSWORDS_POOL, ARABIC_PASSPHRASE_WORDS, PASSPHRASE_ADJECTIVES,
  PASSPHRASE_NOUNS, PASSPHRASE_VERBS,
} = require('../utils/constants.ts');
const {
  CHARACTER_GROUPS, SIMILAR_CHARACTERS, DEFAULT_PASSWORD_OPTIONS,
  DEFAULT_PASSPHRASE_OPTIONS, PASSPHRASE_SEPARATORS, generatePassword,
  generatePassphrase, validatePasswordOptions,
} = require('../utils/passwordGenerator.ts');
const baseline = require('../docs/localization-results.json');

test('search space and exact rational times', () => {
  const result = simulateGuessing(4, 10, 100);
  assert.equal(result.possibilities, 10000n);
  assert.deepEqual(result.average, { numerator: 10001n, denominator: 200n });
  assert.deepEqual(result.maximum, { numerator: 10000n, denominator: 100n });
  assert.deepEqual(formatDuration(result.average), { value: '50.01', label: 'ثانية' });
  assert.deepEqual(formatDuration(result.maximum), { value: '1.67', label: 'دقيقة' });
});

test('minimum and maximum remain representable', () => {
  const smallest = simulateGuessing(1, 10, 1000000000);
  assert.equal(formatDuration(smallest.average).value, '0.0000000055');
  const largest = simulateGuessing(32, 94, 100);
  assert.equal(largest.possibilities, 94n ** 32n);
  assert.match(formatPossibilities(largest.possibilities), /^≈ [1-9].*10\^63$/);
  assert.match(formatDuration(largest.maximum).value, /^≈/);
  assert.equal(formatDuration(largest.maximum).label, 'مليار سنة');
  assert.equal(formatPossibilities(9999999999999999999n), '≈ 1 × 10^19');
});

test('all controls and durations produce finite nonempty displays', () => {
  for (const { size } of characterSets) for (const rate of guessRates) {
    for (let length = 1; length <= 32; length++) {
      const { possibilities, average, maximum } = simulateGuessing(length, size, rate);
      assert.ok(possibilities >= 10n);
      for (const time of [average, maximum]) {
        const { value } = formatDuration(time);
        assert.doesNotMatch(value, /Infinity|NaN/);
        assert.notEqual(value, '0');
      }
    }
  }
  for (const args of [[0, 10, 100], [33, 10, 100], [1.5, 10, 100], [1, 0, 100], [1, 10, 0]]) {
    assert.throws(() => simulateGuessing(...args), RangeError);
  }
});

test('unbiased random index rejects the incomplete tail', (context) => {
  const numbers = [4294967295, 17];
  const mock = context.mock.method(crypto, 'getRandomValues', (array) => {
    array[0] = numbers.shift();
    return array;
  });
  assert.equal(randomIndex(10), 7);
  assert.equal(mock.mock.callCount(), 2);
  assert.throws(() => randomIndex(0), RangeError);
  mock.mock.mockImplementation((array) => {
    array[0] = 4294967295;
    return array;
  });
  assert.throws(() => randomIndex(10), /Unable to draw/);
  assert.equal(mock.mock.callCount(), 130);
});

test('all recorded meter and challenge scores stay stable', () => {
  for (const example of baseline.examples) {
    assert.equal(calculateStrength(example.input).score, example.after.score);
  }
  assert.equal(CHALLENGE_PASSWORDS_POOL.length, baseline.challenge.length);
  for (const { input, after } of baseline.challenge) assert.equal(calculateStrength(input).score, after);
  for (const { input, score } of baseline.unicodeCases) assert.equal(calculateStrength(input).score, score);
});

test('the challenge replaces only the Persian-digit Layla sample and retains its score', () => {
  const original = 'ليلى\u06f2\u06f0\u06f2\u06f5';
  const revised = 'ليلى2025';
  const liveInputs = CHALLENGE_PASSWORDS_POOL.map(({ password }) => password);
  assert.deepEqual([...liveInputs].sort(), baseline.challenge.map(({ input }) =>
    input === original ? revised : input,
  ).sort());
  assert.equal(calculateStrength(revised).score, 0);
  assert.equal(calculateStrength(revised).score, calculateStrength(original).score);
  assert.equal(calculateStrength(revised).score, calculateStrength('ليلى٢٠٢٥').score);
});

test('password generation meets length, membership, minima and exclusions', () => {
  const alphabet = Object.values(CHARACTER_GROUPS).join('');
  assert.equal(new Set(alphabet).size, alphabet.length);
  const onlyDigits = { uppercase: false, lowercase: false, digits: true, symbols: false };
  assert.match(generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length: 5, enabled: onlyDigits,
    minimumSymbols: -10, avoidSimilar: true }), /^[2-9]{5}$/);

  for (const options of [
    { ...DEFAULT_PASSWORD_OPTIONS, length: 5, minimumDigits: 0, minimumSymbols: 0 },
    { ...DEFAULT_PASSWORD_OPTIONS, length: 128, minimumDigits: 65, minimumSymbols: 61, avoidSimilar: true },
    DEFAULT_PASSWORD_OPTIONS,
  ]) {
    const value = generatePassword(options);
    assert.equal(value.length, options.length);
    assert.ok([...value].every((character) => alphabet.includes(character)));
    assert.match(value, /[A-Z]/);
    assert.match(value, /[a-z]/);
    assert.ok([...value].filter((character) => CHARACTER_GROUPS.digits.includes(character)).length >= Math.max(1, options.minimumDigits));
    assert.ok([...value].filter((character) => CHARACTER_GROUPS.symbols.includes(character)).length >= Math.max(1, options.minimumSymbols));
    if (options.avoidSimilar) assert.ok([...value].every((character) => !SIMILAR_CHARACTERS.includes(character)));
  }
});

test('contradictory password settings fail before drawing any randomness', (context) => {
  const draws = context.mock.method(crypto, 'getRandomValues', () => assert.fail('unexpected randomness'));
  for (const override of [
    { length: 4 }, { length: 129 }, { length: 12.5 }, { length: NaN }, { length: Infinity },
    { enabled: { uppercase: false, lowercase: false, digits: false, symbols: false } },
    { minimumDigits: -1 }, { minimumSymbols: 0.5 }, { minimumDigits: NaN },
    { length: 5, minimumDigits: 3, minimumSymbols: 2 },
  ]) {
    const options = { ...DEFAULT_PASSWORD_OPTIONS, ...override };
    assert.ok(validatePasswordOptions(options));
    assert.throws(() => generatePassword(options), RangeError);
  }
  assert.equal(draws.mock.callCount(), 0);
});

test('shuffle draws fresh positions for all required character classes', (context) => {
  let sample = 0;
  context.mock.method(crypto, 'getRandomValues', (array) => {
    array[0] = sample;
    return array;
  });
  const options = { ...DEFAULT_PASSWORD_OPTIONS, length: 5 };
  const first = generatePassword(options);
  sample = 4;
  const second = generatePassword(options);
  assert.match(first, /0/);
  assert.match(second, /4/);
  assert.notEqual(first.indexOf('0'), second.indexOf('4'));
  assert.notEqual(first.indexOf('!'), second.indexOf('%'));
});

test('passphrase generation preserves the supplied word lists and configurable formatting', (context) => {
  context.mock.method(crypto, 'getRandomValues', (array) => {
    array[0] = 0;
    return array;
  });
  const words = [PASSPHRASE_ADJECTIVES[0], PASSPHRASE_NOUNS[0], PASSPHRASE_VERBS[0]];
  const english = Array.from({ length: 8 }, (_, index) => words[index % words.length]);
  const capitalize = (word) => word[0].toUpperCase() + word.slice(1);
  assert.equal(generatePassphrase(DEFAULT_PASSPHRASE_OPTIONS), english.slice(0, 4).map(capitalize).join('-'));
  for (const { value: separator } of PASSPHRASE_SEPARATORS) {
    assert.equal(generatePassphrase({ ...DEFAULT_PASSPHRASE_OPTIONS, wordCount: 8,
      separator, capitalize: false, addDigit: true }), english.join(separator) + '0');
  }
  assert.equal(generatePassphrase({ ...DEFAULT_PASSPHRASE_OPTIONS, language: 'ar', wordCount: 3 }),
    Array(3).fill(ARABIC_PASSPHRASE_WORDS[0]).join('-'));
  for (const override of [{ language: 'fr' }, { wordCount: 2 }, { wordCount: 9 }, { wordCount: 3.5 }, { separator: '/' }]) {
    assert.throws(() => generatePassphrase({ ...DEFAULT_PASSPHRASE_OPTIONS, ...override }), RangeError);
  }
});

test('improved examples display their actual score', () => {
  const result = calculateStrength('aaaaaaaaaaaa');
  const improved = getImprovedExample(result);
  assert.equal(improved.score, 50);
  assert.equal(calculateStrength(improved.password).score, improved.score);
  assert.ok(improved.score > result.score);
  assert.equal(getImprovedExample({ ...result, betterChoice: 'password' }), undefined);
});

const { estimateGuesses } = require('../utils/guessEstimator.ts');
const { formatGuessDuration, guessScenarios, MAX_GUESS_INPUT } = require('../utils/guessTime.ts');

test('detects common words and patterns in Arabic, English and mixed text', () => {
  for (const [input, match] of [
    ['password', 'dictionary'],
    ['كلمةالمرور', 'dictionary'],
    ['مدرسة', 'dictionary'],
    ['ليلى٢٠٢٥', 'dictionary'],
    ['سسسسسسسس', 'repeat'],
    ['ابتثجح', 'dictionary'],
    ['AbcAbcAbc', 'repeat'],
    ['abcdef', 'sequence'],
  ]) {
    const result = estimateGuesses(input);
    assert.ok(result.sequence.some(({ pattern }) => pattern === match), input);
    assert.ok(result.guesses > 0 && Number.isFinite(result.guesses));
  }
  const mixed = estimateGuesses('مدرسةpassword');
  for (const token of ['مدرسة', 'password']) {
    assert.ok(mixed.sequence.some((match) => match.pattern === 'dictionary' && match.token === token));
  }
  assert.equal(estimateGuesses('١٢٣٤٥٦').guesses, estimateGuesses('123456').guesses);
  assert.equal(estimateGuesses('۱۲۳۴۵۶').guesses, estimateGuesses('123456').guesses);
});

test('uses stated rates and formats durations with at most two significant digits', () => {
  assert.deepEqual(Object.values(guessScenarios).map(({ rate }) => rate), [1e10, 1e4, 10, 100 / 3600]);
  assert.equal(guessScenarios.slow.speed, '10,000 محاولة/ثانية');
  assert.equal(formatGuessDuration(450_000, 'slow'), '45 ثانية');
  assert.equal(formatGuessDuration(31 * 86400 * 1e4, 'slow'), '31 يومًا');
  assert.equal(formatGuessDuration(7 * 365 * 86400 * 1e4, 'slow'), '7 سنوات');
  assert.equal(formatGuessDuration(4.2e6 * 365 * 86400 * 1e4, 'slow'), '4.2 مليون سنة');
  assert.equal(formatGuessDuration(1, 'fast'), 'أقل من 1 مللي ثانية');
  assert.match(formatGuessDuration(1e100, 'slow'), /سنة$/);
  assert.equal(formatGuessDuration(Infinity, 'slow'), 'التقدير خارج نطاق النموذج');
});

test('does not estimate an empty input or a truncated prefix', () => {
  assert.equal(estimateGuesses(''), null);
  assert.ok(estimateGuesses('x'.repeat(MAX_GUESS_INPUT)).guesses > 0);
  assert.equal(estimateGuesses('x'.repeat(MAX_GUESS_INPUT + 1)), null);
});
