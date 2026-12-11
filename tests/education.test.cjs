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
const { CHALLENGE_PASSWORDS_POOL } = require('../utils/constants.ts');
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
});

test('all recorded meter and challenge scores stay stable', () => {
  for (const example of baseline.examples) {
    assert.equal(calculateStrength(example.input).score, example.after.score);
  }
  assert.equal(CHALLENGE_PASSWORDS_POOL.length, baseline.challenge.length);
  for (const { input, after } of baseline.challenge) assert.equal(calculateStrength(input).score, after);
  for (const { input, score } of baseline.unicodeCases) assert.equal(calculateStrength(input).score, score);
});

test('improved examples display their actual score', () => {
  const result = calculateStrength('aaaaaaaaaaaa');
  const improved = getImprovedExample(result);
  assert.equal(improved.score, 50);
  assert.equal(calculateStrength(improved.password).score, improved.score);
  assert.ok(improved.score > result.score);
  assert.equal(getImprovedExample({ ...result, betterChoice: 'password' }), undefined);
});
