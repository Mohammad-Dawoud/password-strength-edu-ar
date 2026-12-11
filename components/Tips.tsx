'use client';

import { type StrengthResult, getImprovedExample } from '@/utils/scoring';

interface TipsProps {
  result: StrengthResult;
  presenterMode: boolean;
  highContrast: boolean;
  onUseSuggestion?: (suggestion: string) => void;
}

/**
 * Tips panel showing top suggestions based on password weaknesses.
 */
export default function Tips({
  result,
  presenterMode,
  highContrast,
  onUseSuggestion,
}: TipsProps) {
  const { suggestions } = result;
  const improvement = getImprovedExample(result);

  const textClasses = highContrast ? 'text-white' : 'text-gray-900';
  const mutedClasses = highContrast ? 'text-gray-300' : 'text-gray-600';

  const handleUseSuggestion = () => {
    if (improvement && onUseSuggestion) {
      onUseSuggestion(improvement.password);
    }
  };

  return (
    <div className="space-y-4">
      <h3
        className={`font-semibold ${textClasses} ${
          presenterMode ? 'text-presenter-lg' : 'text-lg'
        }`}
      >
        نصائح لتحسين كلمة المرور
      </h3>

      {/* Better Choice Suggestion */}
      {improvement && (
        <div
          className={`p-4 rounded-lg border-2 ${
            highContrast
              ? 'bg-green-900/50 border-green-400'
              : 'bg-green-50 border-green-300'
          }`}
        >
          <div className={`font-semibold mb-2 ${highContrast ? 'text-green-300' : 'text-green-700'} ${presenterMode ? 'text-presenter-base' : 'text-base'}`}>
            مثال آخر للتجربة
          </div>
          <button
            onClick={handleUseSuggestion}
            className={`block w-full text-start px-3 py-2 rounded font-mono cursor-pointer transition-all ${
              highContrast
                ? 'bg-gray-800 text-green-300 hover:bg-gray-700 hover:ring-2 hover:ring-green-400'
                : 'bg-white text-green-800 border border-green-200 hover:bg-green-100 hover:ring-2 hover:ring-green-400'
            } ${presenterMode ? 'text-presenter-base' : 'text-base'}`}
            title="جرّب هذا المثال في المقياس"
          >
            <bdi dir="auto">{improvement.password}</bdi>
          </button>
          <p className={`mt-2 ${mutedClasses} ${presenterMode ? 'text-sm' : 'text-xs'}`}>
            درجة المثال في المقياس: {improvement.score} من 100.
          </p>
        </div>
      )}

      <ol className="space-y-3">
        {suggestions.slice(0, 5).map((suggestion, index) => (
          <li
            key={index}
            className={`flex items-start gap-3 p-3 rounded-lg ${
              highContrast
                ? 'bg-gray-800 border border-gray-600'
                : 'bg-gray-50 border border-gray-200'
            }`}
          >
            <span
              className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-bold
                ${highContrast ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'}
                ${presenterMode ? 'text-lg' : 'text-sm'}`}
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <p
              className={`${textClasses} ${
                presenterMode ? 'text-presenter-sm' : 'text-sm'
              }`}
            >
              {suggestion}
            </p>
          </li>
        ))}
      </ol>

      {/* Key recommendations box */}
      <div
        className={`mt-6 p-4 rounded-lg ${
          highContrast
            ? 'bg-blue-900/50 border-2 border-blue-400'
            : 'bg-blue-50 border-2 border-blue-200'
        }`}
      >
        <h4
          className={`font-semibold mb-3 ${textClasses} ${
            presenterMode ? 'text-presenter-base' : 'text-base'
          }`}
        >
          توصيات مهمة
        </h4>
        <ul className={`space-y-2 ${mutedClasses} ${presenterMode ? 'text-presenter-sm' : 'text-sm'}`}>
          <li className="flex items-start gap-2">
            <span aria-hidden="true">🔒</span>
            <span>
              <strong>مدير كلمات المرور</strong> يساعدك على توليد كلمة مختلفة لكل حساب وحفظها.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span aria-hidden="true">📱</span>
            <span>
              <strong>التحقق بخطوتين (<bdi dir="ltr">2FA</bdi>)</strong> يضيف خطوة حماية عند تسجيل الدخول.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span aria-hidden="true">↻</span>
            <span>
              <strong>كلمات مرور فريدة</strong> استخدم كلمة مختلفة لكل حساب للحد من أثر أي تسريب.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
