'use client';

import { StrengthResult } from '@/utils/scoring';
import { STRENGTH_LABELS } from '@/utils/constants';

interface StrengthBarProps {
  result: StrengthResult;
  presenterMode: boolean;
  highContrast: boolean;
}

/**
 * Visual strength bar with score, label, and crack time estimate.
 * Uses both color and text for accessibility.
 */
export default function StrengthBar({
  result,
  presenterMode,
  highContrast,
}: StrengthBarProps) {
  // Color mapping for the bar
  const getBarColor = (score: number): string => {
    if (score < 20) return highContrast ? 'bg-red-500' : 'bg-red-600';
    if (score < 40) return highContrast ? 'bg-orange-400' : 'bg-orange-500';
    if (score < 60) return highContrast ? 'bg-yellow-400' : 'bg-yellow-500';
    if (score < 80) return highContrast ? 'bg-green-400' : 'bg-green-500';
    return highContrast ? 'bg-emerald-400' : 'bg-emerald-600';
  };

  const textClasses = highContrast ? 'text-white' : 'text-gray-900';
  const mutedClasses = highContrast ? 'text-gray-300' : 'text-gray-600';

  return (
    <div className="space-y-3">
      {/* Score and Label */}
      <div className="flex justify-between items-baseline">
        <div dir="ltr" className="shrink-0">
          <span
            className={`font-bold ${textClasses} ${
              presenterMode ? 'text-presenter-xl' : 'text-3xl'
            }`}
          >
            {result.score}
          </span>
          <span
            className={`${mutedClasses} ${
              presenterMode ? 'text-presenter-sm' : 'text-sm'
            } ms-1`}
          >
            / 100
          </span>
        </div>
        <span
          className={`font-semibold ${textClasses} ${
            presenterMode ? 'text-presenter-lg' : 'text-xl'
          }`}
          aria-live="polite"
        >
          {result.label}
        </span>
      </div>

      {/* Progress Bar */}
      <div
        className={`h-6 rounded-full overflow-hidden ${
          highContrast ? 'bg-gray-700' : 'bg-gray-200'
        }`}
        role="progressbar"
        aria-valuenow={result.score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`قوة كلمة المرور ${result.score} من 100، ${result.label}`}
      >
        <div
          className={`h-full transition-all duration-500 ease-out ${getBarColor(
            result.score
          )} ${result.score > 0 ? 'animate-strength' : ''}`}
          style={{ inlineSize: `${result.score}%` }}
        />
      </div>

      {/* Text label below bar for accessibility */}
      <div
        className={`flex flex-wrap justify-between gap-x-2 gap-y-1 ${
          presenterMode ? 'text-presenter-sm' : 'text-xs'
        } ${mutedClasses}`}
      >
        {STRENGTH_LABELS.map((label) => <span key={label}>{label}</span>)}
      </div>

      {/* Crack Time Estimate */}
      {result.characterAnalysis.length > 0 && (
        <div
          className={`mt-4 p-3 rounded-lg ${
            highContrast
              ? 'bg-gray-800 border border-gray-600'
              : 'bg-gray-50 border border-gray-200'
          }`}
        >
          <p
            className={`${mutedClasses} ${
              presenterMode ? 'text-sm' : 'text-xs'
            }`}
          >
            الزمن التقديري للتخمين
          </p>
          <p
            className={`font-mono font-bold ${textClasses} ${
              presenterMode ? 'text-presenter-sm' : 'text-sm'
            }`}
          >
            {result.crackTimeCategory}
          </p>
          <p className={`mt-1 text-xs ${mutedClasses}`}>
            تقدير تعليمي مبني على درجة المقياس. قد يختلف زمن التخمين الفعلي كثيرًا.
          </p>
        </div>
      )}
    </div>
  );
}
