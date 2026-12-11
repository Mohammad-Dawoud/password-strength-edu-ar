'use client';

import { useState, useMemo } from 'react';
import PasswordInput from './PasswordInput';
import StrengthBar from './StrengthBar';
import Checklist from './Checklist';
import Tips from './Tips';
import PassphraseMode from './PassphraseMode';
import Modal from './Modal';
import { calculateStrength, getImprovedExample } from '@/utils/scoring';
import Icon from './Icon';
import { PATTERN_LABELS } from '@/utils/patterns';

interface PasswordMeterCompactProps {
  presenterMode: boolean;
  highContrast: boolean;
}

/**
 * Compact password meter with modal-based details.
 * Designed to minimize scrolling on a single screen.
 */
export default function PasswordMeterCompact({
  presenterMode,
  highContrast,
}: PasswordMeterCompactProps) {
  const [password, setPassword] = useState('');
  const [showPassphraseMode, setShowPassphraseMode] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [showPatterns, setShowPatterns] = useState(false);
  // Calculate strength whenever password changes
  const strengthResult = useMemo(() => calculateStrength(password), [password]);

  // Count passed checks for quick summary
  const { characterAnalysis, patterns } = strengthResult;
  const hasPasswordEntered = characterAnalysis.length > 0;

  const checks = [
    characterAnalysis.length >= 8,
    characterAnalysis.length >= 12,
    ...(characterAnalysis.hasUncasedLetter && !characterAnalysis.hasLowercase && !characterAnalysis.hasUppercase
      ? [characterAnalysis.hasLetter]
      : [characterAnalysis.hasLowercase, characterAnalysis.hasUppercase]),
    characterAnalysis.hasNumbers,
    characterAnalysis.hasSymbols,
  ];
  const checksPass = checks.filter(Boolean).length;
  const totalChecks = checks.length;
  const improvement = useMemo(() => getImprovedExample(strengthResult), [strengthResult]);

  return (
    <div className="lab-meter">
      {/* Password Input - Main focus area */}
      <section>
        <PasswordInput
          password={password}
          setPassword={setPassword}
          presenterMode={presenterMode}
          highContrast={highContrast}
          onOpenPassphrase={() => setShowPassphraseMode(true)}
        />
      </section>

      {/* Strength Bar - Always visible, prominent */}
      <section>
        <StrengthBar result={strengthResult} />
      </section>

      {/* Action Buttons Row - Checklist, Tips, Patterns */}
      <div className="lab-actions">
        <button
          onClick={() => setShowChecklist(true)}
          className="lab-action"
          aria-haspopup="dialog"
        >
          <span className="lab-with-icon"><Icon name="list" /> معايير قوة كلمة المرور</span>
          <span className="lab-count">
            <bdi dir="ltr">{checksPass}/{totalChecks}</bdi>
          </span>
        </button>

        <button
          onClick={() => setShowTips(true)}
          className="lab-action"
          aria-haspopup="dialog"
        >
          <span className="lab-with-icon"><Icon name="bulb" /> نصائح</span>
          {strengthResult.suggestions.length > 0 && (
            <span className="lab-count">
              {strengthResult.suggestions.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setShowPatterns(true)}
          className="lab-action"
          aria-haspopup="dialog"
        >
          <span className="lab-with-icon"><Icon name="pattern" /> أنماط كلمات المرور</span>
          <span className="lab-count">
            {patterns.length}
          </span>
        </button>
      </div>

      {/* Better Choice Quick Preview (if available) */}
      {improvement && (
        <button
          type="button"
          className="lab-button w-full text-start"
          onClick={() => setPassword(improvement.password)}
        >
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className={`${presenterMode ? 'text-presenter-sm' : 'text-sm'}`}>
              جرّب مثالًا بدرجة {improvement.score} من 100
            </span>
            <code className={`font-mono ${presenterMode ? 'text-presenter-sm' : 'text-sm'}`}>
              <bdi dir="auto">{improvement.password}</bdi>
            </code>
          </span>
        </button>
      )}

      <div className="lab-meter-meta">
        <p><strong>{characterAnalysis.length}</strong> محارف</p>
        {hasPasswordEntered && <p role="status">لم يُجرَ فحص تسريب كلمات المرور في نسخة المعرض.</p>}
      </div>

      {/* Checklist Modal */}
      <Modal
        isOpen={showChecklist}
        onClose={() => setShowChecklist(false)}
        title="معايير قوة كلمة المرور"
        highContrast={highContrast}
        presenterMode={presenterMode}
      >
        <Checklist
          result={strengthResult}
          presenterMode={presenterMode}
          highContrast={highContrast}
        />
      </Modal>

      {/* Tips Modal */}
      <Modal
        isOpen={showTips}
        onClose={() => setShowTips(false)}
        title="نصائح لتحسين كلمة المرور"
        highContrast={highContrast}
        presenterMode={presenterMode}
      >
        <Tips
          result={strengthResult}
          presenterMode={presenterMode}
          highContrast={highContrast}
          onUseSuggestion={(suggestion) => {
            setPassword(suggestion);
            setShowTips(false);
          }}
        />
      </Modal>

      {/* Patterns Modal */}
      <Modal
        isOpen={showPatterns}
        onClose={() => setShowPatterns(false)}
        title={`أنماط كلمات المرور (${patterns.length})`}
        highContrast={highContrast}
        presenterMode={presenterMode}
      >
        <div className="space-y-4">
          {patterns.length === 0 ? (
            <div className={`p-4 rounded-lg ${
              highContrast
                ? 'bg-green-900/30 border border-green-600'
                : 'bg-green-50 border border-green-200'
            }`}>
              <p className={`font-medium ${
                highContrast ? 'text-green-400' : 'text-green-700'
              } ${presenterMode ? 'text-presenter-sm' : 'text-base'}`}>
                لم تظهر أنماط شائعة في هذا الفحص.
              </p>
              <p className={`mt-2 ${
                highContrast ? 'text-gray-300' : 'text-gray-600'
              } ${presenterMode ? 'text-sm' : 'text-xs'}`}>
                {hasPasswordEntered 
                  ? 'يفحص المقياس مجموعة محدودة من الأنماط المتوقعة.'
                  : 'أدخل كلمة مرور تجريبية أولًا لعرض الأنماط.'}
              </p>
            </div>
          ) : (
            patterns.map((pattern, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg ${
                  highContrast
                    ? 'bg-red-900/30 border border-red-600'
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className={`font-medium ${
                      highContrast ? 'text-red-400' : 'text-red-700'
                    } ${presenterMode ? 'text-presenter-sm' : 'text-sm'}`}>
                      {PATTERN_LABELS[pattern.type] ?? 'نمط شائع'}
                    </p>
                    <p className={`mt-1 ${
                      highContrast ? 'text-gray-300' : 'text-gray-600'
                    } ${presenterMode ? 'text-sm' : 'text-xs'}`}>
                      {pattern.description}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-mono ${
                    highContrast
                      ? 'bg-red-900 text-red-300'
                      : 'bg-red-100 text-red-600'
                  }`}>
                    خصم {pattern.penalty} نقاط
                  </span>
                </div>
                {pattern.matched && (
                  <p className={`mt-2 font-mono text-xs ${
                    highContrast ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    المقطع المكتشف <bdi dir="auto">{pattern.matched}</bdi>
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* Passphrase Modal */}
      <Modal
        isOpen={showPassphraseMode}
        onClose={() => setShowPassphraseMode(false)}
        title="مولّد عبارات المرور"
        highContrast={highContrast}
        presenterMode={presenterMode}
      >
        <PassphraseMode
          setPassword={(passphrase) => {
            setPassword(passphrase);
            setShowPassphraseMode(false);
          }}
          presenterMode={presenterMode}
          highContrast={highContrast}
        />
      </Modal>
    </div>
  );
}
