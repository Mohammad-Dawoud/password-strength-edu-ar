'use client';

import { useId } from 'react';
import { type StrengthResult } from '@/utils/scoring';
import { SCORE_THRESHOLDS } from '@/utils/constants';

interface StrengthBarProps {
  result: StrengthResult;
}

const strengthLimits = [
  SCORE_THRESHOLDS.VERY_WEAK,
  SCORE_THRESHOLDS.WEAK,
  SCORE_THRESHOLDS.OK,
  SCORE_THRESHOLDS.STRONG,
];

const segments = Array.from({ length: 50 }, (_, index) => index * 3.6 + 1.8);
const graduations = Array.from({ length: 21 }, (_, index) => index);

function StrengthDial({ score }: { score: number }) {
  const id = useId();

  return (
    <div className="lab-dial" dir="ltr" aria-hidden="true">
      <svg viewBox="0 0 260 146" fill="none">
        <defs>
          <g id={id + '-segments'}>
            {segments.map(angle => (
              <rect key={angle} x="6" y="130.5" width="23" height="5" rx="1.6"
                transform={`rotate(${angle} 130 133)`} />
            ))}
          </g>
          <mask id={id + '-reveal'} maskUnits="userSpaceOnUse" x="0" y="0" width="260" height="146">
            <path className="lab-dial-progress" d="M18.5 133a111.5 111.5 0 0 1 223 0"
              pathLength="100" stroke="#fff" strokeWidth="31" strokeDasharray="100 100"
              strokeDashoffset={100 - score} />
          </mask>
        </defs>
        <use href={'#' + id + '-segments'} fill="var(--dial-track)" />
        <use href={'#' + id + '-segments'} fill="currentColor" mask={`url(#${id}-reveal)`} />
        {graduations.map(tick => (
          <path key={tick} d={tick % 5 === 0 ? 'M34 133h10' : 'M34 133h5'}
            stroke="var(--color-muted)" opacity=".48" strokeWidth="1.5"
            transform={`rotate(${tick * 9} 130 133)`} />
        ))}
      </svg>
      <p className="lab-score"><strong>{score}</strong><span> / 100</span></p>
    </div>
  );
}

function GuessingClock() {
  return (
    <svg className="lab-clock" viewBox="0 0 190 126" fill="none" stroke="currentColor"
      strokeLinecap="round" strokeWidth="4" aria-hidden="true">
      <circle cx="99" cy="68" r="52" fill="currentColor" opacity=".07" stroke="none" />
      <path d="M99 23V11m-10 0h20m22 25 8-9m-4-4 9 8" strokeWidth="6" />
      <path d="M62 43a44 44 0 1 1 0 50M39 55h32M24 68h38M44 81h28" />
      <path d="M99 34a34 34 0 0 1 33 41L99 68Z" fill="currentColor" stroke="none" opacity=".16" />
      <path d="M99 39v29l19 10" strokeWidth="5" />
      <circle cx="99" cy="68" r="4" fill="currentColor" />
      <path d="M99 99v3m33-34h-3M75 45l2 2m-2 44 2-2m45 2-2-2m3-44-2 2" strokeWidth="3" />
      <path d="M12 45h14m129 40h19M153 50h9M49 99h-8" opacity=".3" strokeWidth="3" />
    </svg>
  );
}

export default function StrengthBar({ result }: StrengthBarProps) {
  const { score, label, characterAnalysis, crackTimeCategory } = result;
  const level = strengthLimits.filter((limit) => score >= limit).length;
  const entered = characterAnalysis.length > 0;

  return (
    <section className="lab-result" data-strength={entered ? level : undefined} aria-label="نتيجة المقياس">
      <div className="lab-strength">
        <p className="lab-result-label">قوة كلمة المرور</p>
        <div
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`قوة كلمة المرور ${score} من 100، ${label}`}
        >
          <StrengthDial score={score} />
        </div>
        <p className="lab-strength-label" aria-live="polite">{label}</p>
      </div>
      <div className="lab-time">
        <p className="lab-result-label">الزمن التقديري للتخمين</p>
        <GuessingClock />
        <p className="lab-strength-label">{entered ? crackTimeCategory : '—'}</p>
        <p className="lab-time-hint">
          {entered ? 'فئة تعليمية مشتقة من الدرجة والأنماط التي تؤثر فيها. لا تقيس زمنًا فعليًا. المحاكاة النظرية لها تبويب مستقل.' : 'أدخل مثالًا لعرض التقدير.'}
        </p>
      </div>
    </section>
  );
}
