export function randomIndex(length: number): number {
  const range = 2 ** 32;
  if (!Number.isInteger(length) || length < 1 || length > range) {
    throw new RangeError('Invalid selection size');
  }
  const limit = range - range % length;
  const sample = new Uint32Array(1);
  for (let attempt = 0; attempt < 128; attempt++) {
    crypto.getRandomValues(sample);
    if (sample[0] < limit) return sample[0] % length;
  }
  throw new Error('Unable to draw an unbiased random index');
}

export function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = randomIndex(index + 1);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}
