'use client';

import { useMemo, useState } from 'react';
import { characterSets, guessRates, simulateGuessing, formatPossibilities, formatDuration } from '@/utils/guessing';

const presets = [
  { label: 'رمز رقمي قصير', length: 4, size: 10, rate: 100 },
  { label: 'حروف عربية عشوائية', length: 8, size: 28, rate: 1000 },
  { label: 'أحرف عشوائية أكثر', length: 16, size: 62, rate: 1000 },
] as const;
const chartLengths = [1, 8, 16, 24, 32];
const allLengths = Array.from({ length: 32 }, (_, index) => index + 1);
const logTicks = [0, 16, 32, 48, 64];
const formatNumber = new Intl.NumberFormat('en-US');

export default function GuessingSimulation() {
  const [length, setLength] = useState(8);
  const [size, setSize] = useState(26);
  const [rate, setRate] = useState(1000);
  const { possibilities, average, maximum } = simulateGuessing(length, size, rate);
  const avgTime = formatDuration(average);
  const maxTime = formatDuration(maximum);
  const logPerCharacter = Math.log10(size);
  const barCounts = useMemo(
    () => allLengths.map(value => formatPossibilities(BigInt(size) ** BigInt(value))),
    [size],
  );

  return (
    <section className="simulation" aria-labelledby="simulation-heading">
      <header>
        <h2 id="simulation-heading" className="text-2xl font-extrabold">محاكاة التخمين</h2>
        <p className="lab-muted">جرّب كيف يغيّر طول كلمة المرور وحجم مجموعة الأحرف عدد الاحتمالات.</p>
      </header>
      <div className="lab-tools" aria-label="تجارب جاهزة" role="group">
        {presets.map((preset) => (
          <button type="button" key={preset.label} className="lab-button"
            onClick={() => { setLength(preset.length); setSize(preset.size); setRate(preset.rate); }}>
            {preset.label}
          </button>
        ))}
      </div>
      <div className="simulation-controls">
        <label className="simulation-control">
          <span>طول كلمة المرور</span>
          <output aria-hidden="true">{length}</output>
          <input type="range" min={1} max={32} value={length} dir="ltr" aria-label="طول كلمة المرور"
            onChange={(event) => setLength(Number(event.target.value))} />
        </label>
        <label className="simulation-control">
          <span>مجموعة الأحرف المحتملة</span>
          <select className="lab-button" value={size} onChange={(event) => setSize(Number(event.target.value))}>
            {characterSets.map((set) => <option key={set.size} value={set.size}>{set.label} ({set.size})</option>)}
          </select>
        </label>
        <label className="simulation-control">
          <span>سرعة التخمين الافتراضية</span>
          <select className="lab-button" value={rate} onChange={(event) => setRate(Number(event.target.value))}>
            {guessRates.map((option) => <option key={option} value={option}>{formatNumber.format(option)} محاولة في الثانية</option>)}
          </select>
        </label>
      </div>
      <p className="lab-muted text-sm">
        يُقصد بالأحرف هنا الحروف والأرقام والرموز بحسب المجموعة المختارة. أوسع مجموعة تضم 94 عنصرًا مطبوعًا من ASCII دون المسافة.
        المجموعات مبسّطة ولا تغطّي كل عناصر Unicode. السرعات افتراضية للتعلّم.
      </p>
      <div className="simulation-summary lab-surface">
      <div className="simulation-formula">
        <p>معادلة عدد الاحتمالات <bdi dir="ltr">N = C<sup>L</sup></bdi></p>
        <p className="lab-muted text-sm">
          <bdi>N</bdi> عدد الاحتمالات، و<bdi>C</bdi> عدد الأحرف المحتملة، و<bdi>L</bdi> طول كلمة المرور.
        </p>
        <p className="font-bold" aria-live="polite">
          <bdi dir="ltr">{size}<sup>{length}</sup> = {formatPossibilities(possibilities)}</bdi>
        </p>
      </div>
      <dl className="simulation-results" aria-live="polite">
        <div><dt>أحرف المجموعة</dt><dd>{size}</dd></div>
        <div><dt>إجمالي الاحتمالات</dt><dd><bdi dir="ltr">{formatPossibilities(possibilities)}</bdi></dd></div>
        <div><dt>متوسط الزمن النظري</dt><dd><bdi dir="ltr">{avgTime.value}</bdi> {avgTime.label}</dd></div>
        <div><dt>زمن تجربة جميع الاحتمالات</dt><dd><bdi dir="ltr">{maxTime.value}</bdi> {maxTime.label}</dd></div>
      </dl>
      </div>
      <figure className="simulation-chart">
        <figcaption className="font-bold">الاحتمالات بحسب الطول</figcaption>
        <p className="lab-muted text-sm">المحور الرأسي يعرض عدد الاحتمالات بمقياس لوغاريتمي. كل خطوة رأسية تمثّل ضرب العدد في 10 أس 16.</p>
        <div className="simulation-bars" dir="ltr" role="group" aria-label="الأعمدة اللوغاريتمية للأطوال من 1 إلى 32">
          {logTicks.map(tick => (
            <div aria-hidden="true" className="simulation-gridline" key={tick} style={{ bottom: `${tick / 64 * 100}%` }}>
              <span>10<sup>{tick}</sup></span>
            </div>
          ))}
          {allLengths.map(value => (
            <button key={value} type="button" className="simulation-bar" aria-label={`الطول ${value}`}
              aria-pressed={length === value} tabIndex={length === value ? 0 : -1}
              title={`الطول ${value} · ${barCounts[value - 1]}`}
              onClick={() => setLength(value)}
              onKeyDown={event => {
                const next = { ArrowLeft: value - 1, ArrowRight: value + 1, Home: 1, End: 32 }[event.key];
                if (next === undefined) return;
                event.preventDefault();
                const target = Math.min(32, Math.max(1, next));
                setLength(target);
                event.currentTarget.parentElement?.querySelectorAll('button')[target - 1]?.focus();
              }}>
              <span aria-hidden="true" className="simulation-bar-fill" style={{ height: `${value * logPerCharacter / 64 * 100}%` }} />
              {chartLengths.includes(value) && <span className="simulation-bar-tick" aria-hidden="true">{value}</span>}
            </button>
          ))}
        </div>
        <p className="lab-muted text-center text-sm">طول كلمة المرور (المحور الأفقي)</p>
        <div className="lab-tools" role="group" aria-label="اختيار طول من الرسم">
          {chartLengths.map((value) => (
            <button type="button" key={value} aria-pressed={value === length} className="lab-tool" onClick={() => setLength(value)}>{value}</button>
          ))}
        </div>
      </figure>
      <div className="simulation-explanation">
        <p>كل موضع إضافي يضرب عدد الاحتمالات في <strong>{size}</strong>. اختيار الأحرف عشوائيًا يجعل الأنماط المتوقعة أقل احتمالًا.</p>
        <p>تزداد ارتفاعات الأعمدة بخطوات متساوية على المقياس اللوغاريتمي، بينما يزداد عدد الاحتمالات بصورة أسية.</p>
        <p>تفترض المحاكاة اختيارًا عشوائيًا مستقلًا لكل حرف وتجربة الاحتمالات دون تكرار. قد تُخمّن كلمة طويلة متوقعة أو مبنية على كلمات شائعة أسرع بكثير من هذه النتائج النظرية.</p>
      </div>
    </section>
  );
}
