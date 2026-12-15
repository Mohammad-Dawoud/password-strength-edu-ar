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
}

/**
 * Compact password meter with modal-based details.
 * Designed to minimize scrolling on a single screen.
 */
export default function PasswordMeterCompact({
  presenterMode,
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
      <PasswordInput
        password={password}
        setPassword={setPassword}
        presenterMode={presenterMode}
        onOpenPassphrase={() => setShowPassphraseMode(true)}
      >
        <StrengthBar result={strengthResult} />
      </PasswordInput>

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
          <Icon name="chevronLeft" className="lab-action-arrow" />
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
          <Icon name="chevronLeft" className="lab-action-arrow" />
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
          <Icon name="chevronLeft" className="lab-action-arrow" />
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
        <p>عدد الأحرف <strong>{characterAnalysis.length}</strong></p>
        {hasPasswordEntered && <p role="status">لم يُجرَ فحص تسريب كلمات المرور في نسخة المعرض.</p>}
      </div>

      {/* Checklist Modal */}
      <Modal
        isOpen={showChecklist}
        onClose={() => setShowChecklist(false)}
        title="معايير قوة كلمة المرور"
        presenterMode={presenterMode}
      >
        <Checklist
          result={strengthResult}
          presenterMode={presenterMode}
        />
      </Modal>

      {/* Tips Modal */}
      <Modal
        isOpen={showTips}
        onClose={() => setShowTips(false)}
        title="نصائح لتحسين كلمة المرور"
        presenterMode={presenterMode}
      >
        <Tips
          result={strengthResult}
          presenterMode={presenterMode}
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
        presenterMode={presenterMode}
      >
        <div className="space-y-4">
          {patterns.length === 0 ? (
            <div className={`p-4 rounded-lg bg-green-50 border border-green-200`}>
              <p className={`font-medium text-green-700 ${presenterMode ? 'text-presenter-sm' : 'text-base'}`}>
                لم تظهر أنماط شائعة في هذا الفحص.
              </p>
              <p className={`mt-2 text-gray-600 ${presenterMode ? 'text-sm' : 'text-xs'}`}>
                {hasPasswordEntered 
                  ? 'يفحص المقياس مجموعة محدودة من الأنماط المتوقعة.'
                  : 'أدخل كلمة مرور تجريبية أولًا لعرض الأنماط.'}
              </p>
            </div>
          ) : (
            patterns.map((pattern, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg bg-red-50 border border-red-200`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className={`font-medium text-red-700 ${presenterMode ? 'text-presenter-sm' : 'text-sm'}`}>
                      {PATTERN_LABELS[pattern.type] ?? 'نمط شائع'}
                    </p>
                    <p className={`mt-1 text-gray-600 ${presenterMode ? 'text-sm' : 'text-xs'}`}>
                      {pattern.description}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-mono bg-red-100 text-red-600`}>
                    خصم {pattern.penalty} نقاط
                  </span>
                </div>
                {pattern.matched && (
                  <p className={`mt-2 font-mono text-xs text-gray-500`}>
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
        presenterMode={presenterMode}
      >
        <PassphraseMode
          setPassword={(passphrase) => {
            setPassword(passphrase);
            setShowPassphraseMode(false);
          }}
          presenterMode={presenterMode}
        />
      </Modal>
    </div>
  );
}
