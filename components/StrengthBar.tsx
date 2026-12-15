'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { type StrengthResult } from '@/utils/scoring';
import { SCORE_THRESHOLDS } from '@/utils/constants';
import { guessScenarios, type GuessScenario } from '@/utils/guessTime';
import GuessTimeEstimate from './GuessTimeEstimate';
import Icon from './Icon';
import Modal from './Modal';

interface StrengthBarProps {
  result: StrengthResult;
  password: string;
  presenterMode: boolean;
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

export default function StrengthBar({ result, password, presenterMode }: StrengthBarProps) {
  const { score, label, characterAnalysis } = result;
  const [scenario, setScenario] = useState<GuessScenario>('slow');
  const [showTimeInfo, setShowTimeInfo] = useState(false);
  const worker = useRef<Worker | null>(null);
  useEffect(() => () => {
    worker.current?.terminate();
    worker.current = null;
  }, []);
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
        <div className="lab-time-title">
          <p className="lab-result-label">الزمن التقديري للتخمين</p>
          <button className="lab-time-info" type="button" aria-label="عن تقدير زمن التخمين"
            aria-haspopup="dialog" onClick={() => setShowTimeInfo(true)}>
            <Icon name="info" />
          </button>
        </div>
        <GuessingClock />
        <GuessTimeEstimate key={password} password={password} scenario={scenario} worker={worker} />
        <div className="lab-time-controls">
          <select className="lab-time-scenario" aria-label="سيناريو زمن التخمين"
            value={scenario} onChange={(event) => setScenario(event.target.value as GuessScenario)}>
            {Object.entries(guessScenarios).map(([value, { label }]) =>
              <option key={value} value={value}>{label}</option>
            )}
          </select>
          <p className="lab-time-hint">{guessScenarios[scenario].speed}</p>
        </div>
      </div>
      <Modal isOpen={showTimeInfo} onClose={() => setShowTimeInfo(false)}
        title="كيف نقدّر زمن التخمين؟" presenterMode={presenterMode}>
        <p>نقسم عدد المحاولات المقدّر على السرعة المفترضة للسيناريو. يتأثر الزمن الفعلي بالأنماط وحدود المحاولات وطريقة حماية كلمة المرور والعتاد.</p>
        <p className="mt-3">يُحسب التقدير محليًا لأمثلة يصل طولها إلى ١٠٠ وحدة نصية، وقد يتكوّن الرمز الواحد من أكثر من وحدة.</p>
      </Modal>
    </section>
  );
}
