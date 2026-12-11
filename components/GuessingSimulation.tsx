'use client';

import { useState } from 'react';
import { characterSets, guessRates, simulateGuessing, formatPossibilities, formatDuration } from '@/utils/guessing';

const presets = [
  { label: 'رمز رقمي قصير', length: 4, size: 10, rate: 100 },
  { label: 'حروف عربية عشوائية', length: 8, size: 28, rate: 1000 },
  { label: 'أحرف عشوائية أكثر', length: 16, size: 62, rate: 1000 },
] as const;
const chartLengths = [1, 8, 16, 24, 32];
const formatNumber = new Intl.NumberFormat('en-US');

export default function GuessingSimulation() {
  const [length, setLength] = useState(8);
  const [size, setSize] = useState(26);
  const [rate, setRate] = useState(1000);
  const { possibilities, average, maximum } = simulateGuessing(length, size, rate);
  const avgTime = formatDuration(average);
  const maxTime = formatDuration(maximum);
  const ceiling = Math.ceil(32 * Math.log10(94) / 16) * 16;
  const x = (value: number) => 48 + (value - 1) * 312 / 31;
  const y = (value: number) => 126 - value * 108 / ceiling;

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
      <div className="simulation-formula lab-surface">
        <p>معادلة عدد الاحتمالات <bdi dir="ltr">N = C<sup>L</sup></bdi></p>
        <p className="lab-muted text-sm">
          <bdi>N</bdi> عدد الاحتمالات، و<bdi>C</bdi> عدد الأحرف المحتملة، و<bdi>L</bdi> طول كلمة المرور.
        </p>
        <p className="font-bold" aria-live="polite">
          <bdi dir="ltr">{size}<sup>{length}</sup> = {formatPossibilities(possibilities)}</bdi>
        </p>
      </div>
      <dl className="simulation-results lab-surface" aria-live="polite">
        <div><dt>أحرف المجموعة</dt><dd>{size}</dd></div>
        <div><dt>إجمالي الاحتمالات</dt><dd><bdi dir="ltr">{formatPossibilities(possibilities)}</bdi></dd></div>
        <div><dt>متوسط الزمن النظري</dt><dd><bdi dir="ltr">{avgTime.value}</bdi> {avgTime.label}</dd></div>
        <div><dt>زمن تجربة جميع الاحتمالات</dt><dd><bdi dir="ltr">{maxTime.value}</bdi> {maxTime.label}</dd></div>
      </dl>
      <figure className="simulation-chart">
        <figcaption className="font-bold">الاحتمالات بحسب الطول</figcaption>
        <p className="lab-muted text-sm">المحور الرأسي يعرض عدد الاحتمالات بمقياس لوغاريتمي. كل خطوة رأسية تمثّل ضرب العدد في 10 أس 16.</p>
        <svg viewBox="0 0 376 158" role="img"
          aria-label={`رسم الاحتمالات على مقياس لوغاريتمي. الطول المحدد ${length} والاحتمالات ${formatPossibilities(possibilities)}`}>
          {[0, 16, 32, 48, 64].map((exp) => (
            <g key={exp}>
              <line x1="48" x2="360" y1={y(exp)} y2={y(exp)} className="simulation-grid" />
              <text x="43" y={y(exp) + 3} textAnchor="end" direction="ltr">10^{exp}</text>
            </g>
          ))}
          {chartLengths.map((value) => <text key={value} x={x(value)} y="145" textAnchor="middle">{value}</text>)}
          <path d={`M ${x(1)} ${y(Math.log10(size))} L ${x(32)} ${y(32 * Math.log10(size))}`} className="simulation-curve" />
          <circle cx={x(length)} cy={y(length * Math.log10(size))} r="5" className="simulation-point" />
        </svg>
        <p className="lab-muted text-center text-sm">طول كلمة المرور (المحور الأفقي)</p>
        <div className="lab-tools" role="group" aria-label="اختيار طول من الرسم">
          {chartLengths.map((value) => (
            <button type="button" key={value} aria-pressed={value === length} className="lab-tool" onClick={() => setLength(value)}>{value}</button>
          ))}
        </div>
      </figure>
      <div className="simulation-explanation">
        <p>كل موضع إضافي يضرب عدد الاحتمالات في <strong>{size}</strong>. اختيار الأحرف عشوائيًا يجعل الأنماط المتوقعة أقل احتمالًا.</p>
        <p>يظهر الخط مستقيمًا لأن المقياس اللوغاريتمي يمثّل الضرب المتكرر بخطوات متساوية، بينما يزداد عدد الاحتمالات بصورة أسية.</p>
        <p>تفترض المحاكاة اختيارًا عشوائيًا مستقلًا لكل حرف وتجربة الاحتمالات دون تكرار. قد تُخمّن كلمة طويلة متوقعة أو مبنية على كلمات شائعة أسرع بكثير من هذه النتائج النظرية.</p>
      </div>
    </section>
  );
}
