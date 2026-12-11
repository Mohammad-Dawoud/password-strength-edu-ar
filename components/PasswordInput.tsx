'use client';

import { useState, useId, type ReactNode } from 'react';
import { SAMPLE_PASSWORDS } from '@/utils/constants';
import Icon from './Icon';

interface PasswordInputProps {
  password: string;
  setPassword: (password: string) => void;
  presenterMode: boolean;
  highContrast: boolean;
  onOpenPassphrase?: () => void;
  children: ReactNode;
}

/**
 * Password input component with show/hide toggle, clear button,
 * and sample password dropdown.
 */
export default function PasswordInput({
  password,
  setPassword,
  presenterMode,
  highContrast,
  onOpenPassphrase,
  children,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showSamples, setShowSamples] = useState(false);

  // Stable ID for restoring focus to the examples button
  const samplesId = useId();

  return (
    <>
      <div className="lab-field-row">
        <input
          dir="rtl"
          autoCapitalize="none"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="ادخل كلمة مرور تجريبية"
          className="lab-field"
          aria-label="كلمة مرور تجريبية"
          aria-describedby="fictional-password-warning"
          autoComplete="off"
          spellCheck="false"
        />
        <div className="lab-field-tools">
          {/* Show/Hide Toggle */}
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="lab-button"
            aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
            title={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
            aria-pressed={showPassword}
          >
            <Icon name={showPassword ? 'eyeOff' : 'eye'} />
          </button>
          {/* Clear Button */}
          {password && (
            <button
              type="button"
              onClick={() => setPassword('')}
              className="lab-button"
              aria-label="مسح كلمة المرور"
              title="مسح كلمة المرور"
            >
              <Icon name="clear" />
            </button>
          )}
        </div>
      </div>

      {children}

      {/* Sample Passwords and Passphrase Buttons */}
      <div className="lab-examples">
        <div className="relative flex-1">
          <button
            type="button"
            id={`${samplesId}-samples`}
            onClick={() => setShowSamples(!showSamples)}
            className="lab-button w-full text-start flex justify-between items-center"
            aria-expanded={showSamples}
            aria-haspopup="listbox"
          >
            <span className="lab-with-icon"><Icon name="list" /> أمثلة لكلمات المرور</span>
            <span className={`transition-transform ${showSamples ? 'rotate-180' : ''}`}>
              <span aria-hidden="true">▼</span>
            </span>
          </button>

          {showSamples && (
            <ul
              className={`absolute z-10 w-full mt-1 rounded-lg shadow-sm border max-h-64 overflow-y-auto
                ${highContrast ? 'bg-gray-900 border-white' : 'bg-white border-gray-200'}`}
              role="listbox"
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setShowSamples(false);
                  document.getElementById(`${samplesId}-samples`)?.focus();
                }
              }}
              aria-label="أمثلة لكلمات المرور"
            >
              {SAMPLE_PASSWORDS.map((sample, index) => (
                <li key={index}>
                  <button
                    type="button"
                    onClick={() => {
                      setPassword(sample.value);
                      setShowSamples(false);
                    }}
                    className={`w-full text-start px-4 py-3 transition-colors
                      ${presenterMode ? 'text-presenter-sm' : 'text-sm'}
                      ${highContrast
                        ? 'hover:bg-gray-800 text-white'
                        : 'hover:bg-gray-100 text-gray-700'}`}
                    role="option"
                    aria-selected={password === sample.value}
                  >
                    <span className="block font-semibold">{sample.label} · <bdi dir="auto">{sample.value}</bdi></span>
                    <span className="lab-muted text-sm">{sample.explanation}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {onOpenPassphrase && (
          <button
            type="button"
            onClick={onOpenPassphrase}
            className="lab-button flex items-center gap-2"
            aria-haspopup="dialog"
          >
            <Icon name="words" /> <span>مولّد عبارات المرور</span>
          </button>
        )}
      </div>
    </>
  );
}
