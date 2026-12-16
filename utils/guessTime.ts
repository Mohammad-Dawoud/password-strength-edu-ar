export const MAX_GUESS_INPUT = 100;

export const guessScenarios = {
  fast: { label: 'تخمين سريع لبصمات مسرّبة', rate: 10_000_000_000, speed: '10 مليارات محاولة/ثانية' },
  slow: { label: 'تخمين بطيء لبصمات محمية', rate: 10_000, speed: '10,000 محاولة/ثانية' },
  online: { label: 'تسجيل دخول دون قيود', rate: 10, speed: '10 محاولات/ثانية' },
  throttled: { label: 'تسجيل دخول مع تقييد المحاولات', rate: 100 / 3600, speed: '100 محاولة/ساعة' },
} as const;

export type GuessScenario = keyof typeof guessScenarios;
export type GuessRequest = { id: string; password: string };
export type GuessReply = { id: string; guesses: number | null };

const day = 86_400;
const year = 365 * day;
const durationUnits = [
  [year * 1e9, 'مليار سنة', 'مليار سنة'],
  [year * 1e6, 'مليون سنة', 'مليون سنة'],
  [year * 1e3, 'ألف سنة', 'ألف سنة'],
  [year, 'سنة', 'سنوات'],
  [day, 'يومًا', 'أيام'],
  [3600, 'ساعة', 'ساعات'],
  [60, 'دقيقة', 'دقائق'],
  [1, 'ثانية', 'ثوانٍ'],
  [0.001, 'مللي ثانية', 'مللي ثانية'],
] as const;

const durationNumber = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 2 });
const scientific = new Intl.NumberFormat('en-US', {
  notation: 'scientific', maximumSignificantDigits: 2,
});

export function formatGuessDuration(guesses: number, scenario: GuessScenario): string {
  if (!Number.isFinite(guesses) || guesses < 1) return 'التقدير خارج نطاق النموذج';
  const seconds = guesses / guessScenarios[scenario].rate;
  if (!Number.isFinite(seconds)) return 'التقدير خارج نطاق النموذج';
  if (seconds < 0.001) return 'أقل من 1 مللي ثانية';
  if (seconds >= year * 1e12) return `${scientific.format(seconds / year)} سنة`;

  const [factor, unit, plural] = durationUnits.find(([scale]) => seconds >= scale) ?? durationUnits[8];
  const value = Number((seconds / factor).toPrecision(2));
  return `${durationNumber.format(value)} ${Number.isInteger(value) && value >= 3 && value <= 10 ? plural : unit}`;
}
