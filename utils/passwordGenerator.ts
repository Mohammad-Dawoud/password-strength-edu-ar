import {
  ARABIC_PASSPHRASE_WORDS,
  PASSPHRASE_ADJECTIVES,
  PASSPHRASE_NOUNS,
  PASSPHRASE_VERBS,
} from './constants';
import { randomIndex, shuffled } from './random';

export const MIN_PASSWORD_LENGTH = 5;
export const MAX_PASSWORD_LENGTH = 128;
export const CHARACTER_GROUPS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}:,.?',
};
export const SIMILAR_CHARACTERS = '0O1lI';

export type CharacterGroup = keyof typeof CHARACTER_GROUPS;
export interface PasswordOptions {
  length: number;
  enabled: Record<CharacterGroup, boolean>;
  minimumDigits: number;
  minimumSymbols: number;
  avoidSimilar: boolean;
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 17,
  enabled: { uppercase: true, lowercase: true, digits: true, symbols: true },
  minimumDigits: 1,
  minimumSymbols: 1,
  avoidSimilar: false,
};

function passwordGroups(options: PasswordOptions) {
  return (Object.keys(CHARACTER_GROUPS) as CharacterGroup[])
    .filter((group) => options.enabled[group])
    .map((group) => {
      const minimum = group === 'digits' ? options.minimumDigits : group === 'symbols' ? options.minimumSymbols : 1;
      const characters = [...CHARACTER_GROUPS[group]].filter(
        (character) => !options.avoidSimilar || !SIMILAR_CHARACTERS.includes(character),
      );
      return { characters, minimum };
    });
}

export function validatePasswordOptions(options: PasswordOptions): string | null {
  if (!Number.isInteger(options.length) || options.length < MIN_PASSWORD_LENGTH || options.length > MAX_PASSWORD_LENGTH) {
    return 'أدخل طولًا صحيحًا من 5 إلى 128 حرفًا.';
  }
  const groups = passwordGroups(options);
  if (groups.length === 0) return 'اختر مجموعة أحرف واحدة على الأقل.';
  if (groups.some(({ minimum }) => !Number.isInteger(minimum) || minimum < 0)) {
    return 'أدخل عددًا صحيحًا يساوي صفرًا أو أكثر لكل حد أدنى مفعّل.';
  }
  if (groups.reduce((total, { minimum }) => total + Math.max(1, minimum), 0) > options.length) {
    return 'مجموع الحدود الدنيا أكبر من الطول المحدد. زد الطول أو قلّل الحدود.';
  }
  return null;
}

export function generatePassword(options: PasswordOptions): string {
  const error = validatePasswordOptions(options);
  if (error) throw new RangeError(error);

  const groups = passwordGroups(options);
  const available = groups.flatMap(({ characters }) => characters);
  const password: string[] = [];
  for (const { characters, minimum } of groups) {
    for (let index = 0; index < Math.max(1, minimum); index++) {
      password.push(characters[randomIndex(characters.length)]);
    }
  }
  while (password.length < options.length) {
    password.push(available[randomIndex(available.length)]);
  }
  return shuffled(password).join('');
}

export const PASSPHRASE_SEPARATORS = [
  { value: '-', label: 'شرطة (-)' },
  { value: '.', label: 'نقطة (.)' },
  { value: '_', label: 'شرطة سفلية (_)' },
  { value: ' ', label: 'مسافة' },
  { value: '', label: 'بدون فاصل' },
] as const;
export const PASSPHRASE_WORD_COUNTS = [3, 4, 5, 6, 7, 8];

export interface PassphraseOptions {
  language: 'en' | 'ar';
  wordCount: number;
  separator: typeof PASSPHRASE_SEPARATORS[number]['value'];
  capitalize: boolean;
  addDigit: boolean;
}

export const DEFAULT_PASSPHRASE_OPTIONS: PassphraseOptions = {
  language: 'en',
  wordCount: 4,
  separator: '-',
  capitalize: true,
  addDigit: false,
};

const englishLists = [PASSPHRASE_ADJECTIVES, PASSPHRASE_NOUNS, PASSPHRASE_VERBS];

export function generatePassphrase(options: PassphraseOptions): string {
  if (
    (options.language !== 'ar' && options.language !== 'en')
    || !PASSPHRASE_WORD_COUNTS.includes(options.wordCount)
    || !PASSPHRASE_SEPARATORS.some(({ value }) => value === options.separator)
  ) {
    throw new RangeError('خيارات عبارة المرور غير صالحة.');
  }
  const words = Array.from({ length: options.wordCount }, (_, index) => {
    const list = options.language === 'ar' ? ARABIC_PASSPHRASE_WORDS : englishLists[index % englishLists.length];
    const word = list[randomIndex(list.length)];
    return options.language === 'en' && options.capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word;
  });
  const digit = options.addDigit ? String(randomIndex(10)) : '';
  return words.join(options.separator) + digit;
}
