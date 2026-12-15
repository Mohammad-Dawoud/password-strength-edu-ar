import { ZxcvbnFactory } from '@zxcvbn-ts/core';
import { dictionary as arabic } from '@zxcvbn-ts/language-ar';
import { adjacencyGraphs, dictionary as common } from '@zxcvbn-ts/language-common';
import { dictionary as english } from '@zxcvbn-ts/language-en';
import { foldArabicDigits } from './characters';
import { MAX_GUESS_INPUT } from './guessTime';

const arabicAlphabet = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const alphabetSequences = [];
for (let length = arabicAlphabet.length; length >= 3; length--) {
  for (let start = 0; start <= arabicAlphabet.length - length; start++) {
    const sequence = arabicAlphabet.slice(start, start + length);
    alphabetSequences.push(sequence, Array.from(sequence).reverse().join(''));
  }
}

const estimator = new ZxcvbnFactory({
  maxLength: MAX_GUESS_INPUT,
  graphs: adjacencyGraphs,
  dictionary: {
    ...common,
    ...english,
    ...arabic,
    'passwords-ar-lab': ['كلمةالمرور', 'كلمة المرور', 'كلمةسر', 'مرحبا', 'اختبار', 'احبك', 'أحبك'],
    // The published language-ar dictionaries use romanized spellings.
    'commonWords-ar-lab': [
      'السلام', 'العربية', 'مدرسة', 'كتاب', 'القدس', 'فلسطين', 'الأردن', 'مصر', 'سوريا', 'لبنان',
      'السعودية', 'البيت', 'العائلة', 'أهلا', 'شكرا', 'صباح', 'مساء', 'الخير', 'الربيع', 'الصيف',
      'الخريف', 'الشتاء', 'السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة',
    ],
    'firstnames-ar-lab': [
      'محمد', 'أحمد', 'محمود', 'علي', 'حسن', 'حسين', 'عمر', 'خالد', 'عبدالله', 'يوسف', 'إبراهيم',
      'مريم', 'فاطمة', 'سارة', 'ليلى', 'نور', 'ريم', 'هبة', 'آية', 'زينب', 'ياسمين', 'خديجة',
    ],
    'alphabet-ar-lab': alphabetSequences,
  },
});

export function estimateGuesses(password: string) {
  if (!password || password.length > MAX_GUESS_INPUT) return null;
  return estimator.check(foldArabicDigits(password.normalize('NFC')));
}
