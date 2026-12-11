export const characterSets = [
  { size: 10, label: 'الأرقام فقط' },
  { size: 26, label: 'الحروف الإنجليزية الصغيرة' },
  { size: 52, label: 'الحروف الإنجليزية الكبيرة والصغيرة' },
  { size: 62, label: 'الحروف الإنجليزية والأرقام' },
  { size: 94, label: 'الحروف الإنجليزية والأرقام والرموز' },
  { size: 28, label: 'الحروف العربية الأساسية' },
  { size: 38, label: 'الحروف العربية الأساسية والأرقام الغربية' },
] as const;

export const guessRates = [100, 1000, 1000000, 1000000000] as const;

export function simulateGuessing(length: number, size: number, rate: number) {
  if (!Number.isInteger(length) || length < 1 || length > 32 ||
      !characterSets.some((set) => set.size === size) ||
      !guessRates.some((option) => option === rate)) {
    throw new RangeError('Invalid simulation inputs');
  }
  const possibilities = BigInt(size) ** BigInt(length);
  return {
    possibilities,
    average: { numerator: possibilities + BigInt(1), denominator: BigInt(rate) * BigInt(2) },
    maximum: { numerator: possibilities, denominator: BigInt(rate) },
  };
}

export function formatPossibilities(value: bigint): string {
  const digits = value.toString();
  if (digits.length <= 18) return value.toLocaleString('en-US');
  const rounded = BigInt(digits.slice(0, 4)) + BigInt(Number(digits[4]) >= 5 ? 1 : 0);
  const mantissa = rounded === BigInt(10000) ? '1' : (Number(rounded) / 1000).toString();
  return '≈ ' + mantissa + ' × 10^' + (digits.length - (rounded === BigInt(10000) ? 0 : 1));
}

const year = 365 * 86400;
const units = [
  [year * 1000000000, 'مليار سنة'], [year * 1000000, 'مليون سنة'], [year * 1000, 'ألف سنة'],
  [year, 'سنة'], [30 * 86400, 'شهرًا تقريبًا'], [86400, 'يومًا'],
  [3600, 'ساعة'], [60, 'دقيقة'], [1, 'ثانية'],
] as const;

export function formatDuration({ numerator, denominator }: { numerator: bigint; denominator: bigint }) {
  const [unit, label] = units.find(([scale]) => numerator >= denominator * BigInt(scale)) ?? units[8];
  const divisor = denominator * BigInt(unit);
  const places = numerator < divisor ? 10 : 2;
  const factor = BigInt(10) ** BigInt(places);
  const rounded = (numerator * factor + divisor / BigInt(2)) / divisor;
  const whole = rounded / factor;
  if (whole >= BigInt(1000000)) return { value: formatPossibilities(whole), label };
  const fraction = (rounded % factor).toString().padStart(places, '0').replace(/0+$/, '');
  return { value: whole.toLocaleString('en-US') + (fraction ? '.' + fraction : ''), label };
}
