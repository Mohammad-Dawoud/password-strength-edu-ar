'use client';

import { useState, useCallback } from 'react';
import { getCharacterCount } from '@/utils/characters';
import { randomIndex } from '@/utils/random';
import { calculateStrength } from '@/utils/scoring';
import Icon from './Icon';
import {
  ARABIC_PASSPHRASE_WORDS,
  FICTIONAL_PASSWORD_WARNING,
  PASSPHRASE_ADJECTIVES,
  PASSPHRASE_NOUNS,
  PASSPHRASE_VERBS,
} from '@/utils/constants';

interface PassphraseModeProps {
  setPassword: (password: string) => void;
  presenterMode: boolean;
  highContrast: boolean;
}

/**
 * Passphrase mode with example generator.
 * Demonstrates the power of long, word-based passwords.
 */
export default function PassphraseMode({
  setPassword,
  presenterMode,
  highContrast,
}: PassphraseModeProps) {
  const [examplePassphrase, setExamplePassphrase] = useState<string>('');
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState('-');

  const textClasses = highContrast ? 'text-white' : 'text-gray-900';
  const mutedClasses = highContrast ? 'text-gray-300' : 'text-gray-600';

  const buttonClasses = `
    rounded-lg font-medium transition-all
    ${presenterMode ? 'px-6 py-3 text-presenter-sm' : 'px-4 py-2 text-sm'}
    ${highContrast
      ? 'bg-purple-700 text-white hover:bg-purple-600 border border-purple-400'
      : 'lab-primary'}
  `;

  const selectClasses = `
    rounded-lg border-2 transition-all
    ${presenterMode ? 'p-3 text-presenter-sm' : 'p-2 text-sm'}
    ${highContrast
      ? 'bg-black text-white border-white'
      : 'bg-white text-gray-900 border-gray-300'}
  `;

  // Generate a random passphrase
  const generatePassphrase = useCallback(() => {
    const words: string[] = [];

    // Helper to get random item from array
    const random = <T,>(arr: T[]): T => arr[randomIndex(arr.length)];

    // Helper to capitalize first letter
    const capitalize = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

    for (let i = 0; i < wordCount; i++) {
      if (language === 'ar') {
        words.push(random(ARABIC_PASSPHRASE_WORDS));
        continue;
      }

      // Alternate between adjectives, nouns, and verbs for variety
      const wordType = i % 3;
      if (wordType === 0) {
        words.push(capitalize(random(PASSPHRASE_ADJECTIVES)));
      } else if (wordType === 1) {
        words.push(capitalize(random(PASSPHRASE_NOUNS)));
      } else {
        words.push(capitalize(random(PASSPHRASE_VERBS)));
      }
    }

    const passphrase = words.join(separator);
    setExamplePassphrase(passphrase);
  }, [language, wordCount, separator]);

  // Use the generated passphrase
  const usePassphrase = useCallback(() => {
    if (examplePassphrase) {
      setPassword(examplePassphrase);
    }
  }, [examplePassphrase, setPassword]);

  return (
    <div
      className={`p-4 rounded-lg ${
        highContrast
          ? 'bg-purple-900/30 border-2 border-purple-500'
          : 'lab-surface'
      }`}
    >
      <h3
        className={`font-semibold mb-3 ${textClasses} ${
          presenterMode ? 'text-presenter-lg' : 'text-lg'
        }`}
      >
        عبارة مرور من عدّة كلمات
      </h3>

      <p className={`mb-4 ${mutedClasses} ${presenterMode ? 'text-presenter-sm' : 'text-sm'}`}>
        اختر عدّة كلمات غير مترابطة لتكوين عبارة طويلة يسهل تذكّرها. جرّب مثالًا بالعربية أو الإنجليزية.
      </p>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 mb-4">
        <label className="flex flex-col gap-1">
          <span className={mutedClasses}>لغة العبارة</span>
          <select
            value={language}
            onChange={(event) => {
              setLanguage(event.target.value === 'ar' ? 'ar' : 'en');
              setExamplePassphrase('');
            }}
            className={selectClasses}
          >
            <option value="ar">العربية</option>
            <option value="en">الإنجليزية</option>
          </select>
        </label>
        <div>
          <label
            className={`block mb-1 ${mutedClasses} ${
              presenterMode ? 'text-sm' : 'text-xs'
            }`}
          >
            عدد الكلمات
          </label>
          <select
            value={wordCount}
            onChange={(e) => { setWordCount(Number(e.target.value)); setExamplePassphrase(""); }}
            className={selectClasses}
            aria-label="عدد كلمات عبارة المرور"
          >
            <option value={3}>3 كلمات</option>
            <option value={4}>4 كلمات</option>
            <option value={5}>5 كلمات</option>
            <option value={6}>6 كلمات</option>
          </select>
        </div>

        <div>
          <label
            className={`block mb-1 ${mutedClasses} ${
              presenterMode ? 'text-sm' : 'text-xs'
            }`}
          >
            الفاصل
          </label>
          <select
            value={separator}
            onChange={(e) => { setSeparator(e.target.value); setExamplePassphrase(""); }}
            className={selectClasses}
            aria-label="الفاصل بين الكلمات"
          >
            <option value="-">شرطة (-)</option>
            <option value="_">شرطة سفلية (_)</option>
            <option value=".">نقطة (.)</option>
            <option value=" ">مسافة</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={generatePassphrase}
            className={`lab-with-icon ${buttonClasses}`}
            aria-label="توليد عبارة مرور تجريبية"
          >
            <Icon name="words" /> {examplePassphrase ? "أعد التوليد" : "ولّد مثالًا"}
          </button>
        </div>
      </div>

      {/* Generated passphrase display */}
      {examplePassphrase && (
        <div
          className={`p-4 rounded-lg mb-4 ${
            highContrast
              ? 'bg-black border border-purple-400'
              : 'bg-white border border-purple-300'
          }`}
        >
          <p
            className={`font-mono ${textClasses} ${
              presenterMode ? 'text-presenter-base' : 'text-lg'
            } break-all`}
          >
            <bdi dir="auto">{examplePassphrase}</bdi>
          </p>
          <p className={`mt-2 ${mutedClasses} ${presenterMode ? 'text-sm' : 'text-xs'}`}>
            الطول {getCharacterCount(examplePassphrase)} محرفًا · درجة القوة <bdi dir="ltr">{calculateStrength(examplePassphrase).score}/100</bdi>
          </p>
          <button
            onClick={usePassphrase}
            className={`mt-3 ${buttonClasses}`}
          >
            جرّب هذه العبارة
          </button>
        </div>
      )}

      {/* Warning */}
      <p
        className={`p-3 rounded ${
          highContrast
            ? 'bg-yellow-900/50 text-yellow-100 border border-yellow-500'
            : 'lab-surface'
        } ${presenterMode ? 'text-sm' : 'text-xs'}`}
      >
        <strong>{FICTIONAL_PASSWORD_WARNING}</strong> القوائم هنا صغيرة وللتعلّم. تعتمد القوة على حجم القائمة والاختيار العشوائي أيضًا. استخدم مدير كلمات المرور لحساباتك الحقيقية.
      </p>
    </div>
  );
}
