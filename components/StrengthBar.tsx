'use client';

import { type StrengthResult } from '@/utils/scoring';
import { SCORE_THRESHOLDS, STRENGTH_LABELS } from '@/utils/constants';

interface StrengthBarProps {
  result: StrengthResult;
}

const strengthLimits = [
  SCORE_THRESHOLDS.VERY_WEAK,
  SCORE_THRESHOLDS.WEAK,
  SCORE_THRESHOLDS.OK,
  SCORE_THRESHOLDS.STRONG,
];

export default function StrengthBar({ result }: StrengthBarProps) {
  const { score, label, characterAnalysis, crackTimeCategory } = result;
  const level = strengthLimits.filter((limit) => score >= limit).length;
  const entered = characterAnalysis.length > 0;

  return (
    <section className="lab-result" data-strength={entered ? level : undefined} aria-label="نتيجة المقياس">
      <div className="lab-strength">
        <div className="lab-score-row">
          <div>
            <p className="lab-result-label">قوة كلمة المرور</p>
            <p className="lab-strength-label" aria-live="polite">{label}</p>
          </div>
          <p dir="ltr" className="lab-score"><strong>{score}</strong><span> / 100</span></p>
        </div>
        <div
          className="lab-track"
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`قوة كلمة المرور ${score} من 100، ${label}`}
        >
          <div className="lab-fill" data-level={level} style={{ inlineSize: `${score}%` }} />
        </div>
        <div aria-hidden="true" className="lab-scale">
          {STRENGTH_LABELS.map((strengthLabel) => <span key={strengthLabel}>{strengthLabel}</span>)}
        </div>
      </div>
      <div className="lab-time">
        <p className="lab-result-label">الزمن التقديري للتخمين</p>
        <p className="lab-strength-label">{entered ? crackTimeCategory : '—'}</p>
        <p className="lab-time-hint">
          {entered ? 'فئة تعليمية مشتقة من الدرجة والأنماط التي تؤثر فيها. لا تقيس زمنًا فعليًا. المحاكاة النظرية لها تبويب مستقل.' : 'أدخل مثالًا لعرض التقدير.'}
        </p>
      </div>
    </section>
  );
}
