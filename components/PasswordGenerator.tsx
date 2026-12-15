'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { getCharacterCount } from '@/utils/characters';
import { FICTIONAL_PASSWORD_WARNING } from '@/utils/constants';
import {
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_PASSWORD_OPTIONS,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  PASSPHRASE_SEPARATORS,
  PASSPHRASE_WORD_COUNTS,
  generatePassphrase,
  generatePassword,
  validatePasswordOptions,
  type CharacterGroup,
  type PassphraseOptions,
  type PasswordOptions,
} from '@/utils/passwordGenerator';
import { calculateStrength } from '@/utils/scoring';
import Icon from './Icon';

const tabs = [
  { id: 'password', label: 'كلمة مرور' },
  { id: 'passphrase', label: 'عبارة مرور' },
] as const;
type Mode = typeof tabs[number]['id'];

const groupOptions: { id: CharacterGroup; label: string; sample: string }[] = [
  { id: 'uppercase', label: 'حروف إنجليزية كبيرة', sample: 'A–Z' },
  { id: 'lowercase', label: 'حروف إنجليزية صغيرة', sample: 'a–z' },
  { id: 'digits', label: 'أرقام', sample: '0–9' },
  { id: 'symbols', label: 'رموز خاصة', sample: '!@#$' },
];
const minimumOptions = [
  { field: 'minimumDigits', group: 'digits', label: 'الحد الأدنى للأرقام' },
  { field: 'minimumSymbols', group: 'symbols', label: 'الحد الأدنى للرموز' },
] as const;

export default function PasswordGenerator({ onUse }: { onUse: (value: string) => void }) {
  const id = useId();
  const preview = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<Mode>('password');
  const [password, setPassword] = useState(DEFAULT_PASSWORD_OPTIONS);
  const [passphrase, setPassphrase] = useState(DEFAULT_PASSPHRASE_OPTIONS);
  const [value, setValue] = useState(() => generatePassword(DEFAULT_PASSWORD_OPTIONS));
  const [copyStatus, setCopyStatus] = useState<{ value: string; message: string }>();

  const error = mode === 'password' ? validatePasswordOptions(password) : null;
  const result = value ? calculateStrength(value) : null;
  const isArabicPhrase = mode === 'passphrase' && passphrase.language === 'ar';

  function showValue(next: string) {
    setValue(next);
    setCopyStatus(undefined);
  }

  function updatePassword(options: PasswordOptions) {
    setPassword(options);
    showValue(validatePasswordOptions(options) ? '' : generatePassword(options));
  }

  function updatePassphrase(options: PassphraseOptions) {
    setPassphrase(options);
    showValue(generatePassphrase(options));
  }

  function selectMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    if (next === 'password') updatePassword(password);
    else updatePassphrase(passphrase);
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>) {
    let target: Mode;
    switch (event.key) {
      case 'Home': target = 'password'; break;
      case 'End': target = 'passphrase'; break;
      case 'ArrowLeft':
      case 'ArrowRight': target = mode === 'password' ? 'passphrase' : 'password'; break;
      default: return;
    }
    event.preventDefault();
    selectMode(target);
    document.getElementById(`${id}-${target}-tab`)?.focus();
  }

  async function copyValue() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus({ value, message: 'تم النسخ إلى الحافظة.' });
    } catch {
      const selection = window.getSelection();
      if (selection && preview.current?.textContent === value) {
        selection.selectAllChildren(preview.current);
      }
      setCopyStatus({ value, message: 'تعذّر النسخ تلقائيًا. يمكنك تحديد النص ونسخه يدويًا.' });
    }
  }

  return (
    <div className="lab-generator">
      <div className="generator-tabs" role="tablist" aria-label="نوع النص المولّد">
        {tabs.map(({ id: tab, label }) => (
          <button
            type="button"
            key={tab}
            role="tab"
            id={`${id}-${tab}-tab`}
            aria-selected={mode === tab}
            aria-controls={`${id}-${tab}-panel`}
            tabIndex={mode === tab ? 0 : -1}
            onClick={() => selectMode(tab)}
            onKeyDown={navigateTabs}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="generator-preview" aria-label="معاينة النص المولّد">
        <p className="generator-caption">معاينة تعليمية</p>
        <div className="generator-output">
          {value ? (
            <bdi dir={isArabicPhrase ? 'auto' : 'ltr'} className={isArabicPhrase ? undefined : 'generator-latin'} ref={preview}>
              {value.split(/(\p{Nd}+|[^\p{L}\p{M}\p{Nd}]+)/u).map((part, index) =>
                index % 2 === 0 ? part : (
                  <span key={index} className={/^\p{Nd}/u.test(part) ? 'generator-digit' : 'generator-symbol'}>
                    {part}
                  </span>
                ),
              )}
            </bdi>
          ) : <p className="generator-error" role="status">{error}</p>}
        </div>
        {result && (
          <p className="generator-meta">
            <span>{getCharacterCount(value)} حرفًا</span>
            <span>{result.label} · <bdi dir="ltr">{result.score}/100</bdi></span>
          </p>
        )}
        <div className="generator-actions">
          <button type="button" className="lab-button lab-with-icon" disabled={!!error} onClick={() => {
            if (mode === 'password') updatePassword(password);
            else updatePassphrase(passphrase);
          }}>
            <Icon name="refresh" /> إعادة التوليد
          </button>
          <button type="button" className="lab-button lab-with-icon" disabled={!value} onClick={copyValue}>
            <Icon name="copy" /> نسخ
          </button>
          <button type="button" className="lab-button lab-primary" disabled={!value} onClick={() => onUse(value)}>
            استخدام في المقياس
          </button>
        </div>
        <p className="generator-copy-status" role="status">
          {copyStatus?.value === value ? copyStatus.message : ''}
        </p>
      </section>

      <div role="tabpanel" id={`${id}-password-panel`} aria-labelledby={`${id}-password-tab`} hidden={mode !== 'password'}>
        <div className="generator-options">
          <div>
            <label htmlFor={`${id}-length`}>طول كلمة المرور</label>
            <div className="generator-length">
              <input
                id={`${id}-length`}
                type="number"
                min={MIN_PASSWORD_LENGTH}
                max={MAX_PASSWORD_LENGTH}
                dir="ltr"
                value={Number.isNaN(password.length) ? '' : password.length}
                onChange={(event) => updatePassword({ ...password, length: event.target.valueAsNumber })}
              />
              <input
                type="range"
                aria-label="شريط طول كلمة المرور"
                dir="ltr"
                min={MIN_PASSWORD_LENGTH}
                max={MAX_PASSWORD_LENGTH}
                value={Math.min(MAX_PASSWORD_LENGTH, Math.max(MIN_PASSWORD_LENGTH, password.length || MIN_PASSWORD_LENGTH))}
                onChange={(event) => updatePassword({ ...password, length: event.target.valueAsNumber })}
              />
            </div>
            <p className="generator-hint">من 5 إلى 128 حرفًا في المولّد. نطاق محاكاة التخمين مستقل.</p>
          </div>
          <fieldset>
            <legend>مجموعات الأحرف</legend>
            <div className="generator-groups">
              {groupOptions.map(({ id: group, label, sample }) => (
                <label className="generator-check" key={group}>
                  <input type="checkbox" checked={password.enabled[group]} onChange={(event) => updatePassword({
                    ...password, enabled: { ...password.enabled, [group]: event.target.checked },
                  })} />
                  <span>{label} <bdi dir="ltr">({sample})</bdi></span>
                </label>
              ))}
            </div>
            <p className="generator-hint">تتضمّن النتيجة حرفًا واحدًا على الأقل من كل مجموعة مفعّلة.</p>
          </fieldset>
          <div className="generator-grid">
            {minimumOptions.map(({ field, group, label }) => (
              <label key={field}>
                {label}
                <input type="number" min={0} max={MAX_PASSWORD_LENGTH} dir="ltr"
                  disabled={!password.enabled[group]}
                  value={Number.isNaN(password[field]) ? '' : password[field]}
                  onChange={(event) => updatePassword({ ...password, [field]: event.target.valueAsNumber })}
                />
              </label>
            ))}
          </div>
          <label className="generator-check">
            <input type="checkbox" checked={password.avoidSimilar} onChange={(event) =>
              updatePassword({ ...password, avoidSimilar: event.target.checked })
            } />
            <span>تجنّب الأحرف المتشابهة <bdi dir="ltr">(0 O 1 l I)</bdi></span>
          </label>
        </div>
      </div>

      <div role="tabpanel" id={`${id}-passphrase-panel`} aria-labelledby={`${id}-passphrase-tab`} hidden={mode !== 'passphrase'}>
        <div className="generator-options">
          <div className="generator-grid generator-phrase-grid">
            <label>
              لغة العبارة
              <select value={passphrase.language} onChange={(event) =>
                updatePassphrase({ ...passphrase, language: event.target.value === 'ar' ? 'ar' : 'en' })
              }>
                <option value="en">الإنجليزية</option>
                <option value="ar">العربية</option>
              </select>
            </label>
            <label>
              عدد الكلمات
              <select value={passphrase.wordCount} onChange={(event) =>
                updatePassphrase({ ...passphrase, wordCount: Number(event.target.value) })
              }>
                {PASSPHRASE_WORD_COUNTS.map((count) => <option key={count} value={count}>{count}</option>)}
              </select>
            </label>
            <label>
              الفاصل بين الكلمات
              <select value={passphrase.separator} onChange={(event) =>
                updatePassphrase({ ...passphrase, separator: event.target.value as PassphraseOptions['separator'] })
              }>
                {PASSPHRASE_SEPARATORS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
          <label className="generator-check">
            <input type="checkbox" disabled={passphrase.language === 'ar'} checked={passphrase.language === 'en' && passphrase.capitalize}
              onChange={(event) => updatePassphrase({ ...passphrase, capitalize: event.target.checked })} />
            <span>ابدأ كل كلمة إنجليزية بحرف كبير</span>
          </label>
          <label className="generator-check">
            <input type="checkbox" checked={passphrase.addDigit}
              onChange={(event) => updatePassphrase({ ...passphrase, addDigit: event.target.checked })} />
            <span>أضف رقمًا عشوائيًا في النهاية</span>
          </label>
          <p className="generator-hint">تعتمد قوة العبارة على حجم قائمة الكلمات وطريقة الاختيار العشوائي. القوائم هنا مخصّصة للتعلّم.</p>
        </div>
      </div>
      <p className="generator-caption">يتم التوليد داخل متصفحك. {FICTIONAL_PASSWORD_WARNING}</p>
    </div>
  );
}
