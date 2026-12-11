'use client';

import { useState, useId } from 'react';
import { FICTIONAL_PASSWORD_WARNING, SAMPLE_PASSWORDS } from '@/utils/constants';

interface PasswordInputProps {
  password: string;
  setPassword: (password: string) => void;
  presenterMode: boolean;
  highContrast: boolean;
  onOpenPassphrase?: () => void;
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
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showSamples, setShowSamples] = useState(false);

  // Unique ID for accessibility
  const passwordId = useId();

  const inputClasses = `
    min-w-0 flex-1 rounded-lg border-2 text-start transition-all
    ${presenterMode ? 'p-4 text-presenter-base' : 'p-3 text-lg'}
    ${highContrast
      ? 'bg-black text-white border-white focus:border-blue-400'
      : 'bg-white text-gray-900 border-gray-300 focus:border-blue-500'}
    focus:outline-none
  `;

  const buttonClasses = `
    rounded-lg font-medium transition-all
    ${presenterMode ? 'px-4 py-3 text-presenter-sm' : 'px-3 py-2 text-sm'}
    ${highContrast
      ? 'bg-gray-800 text-white border border-white hover:bg-gray-700'
      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}
  `;

  const labelClasses = `
    block font-medium mb-2
    ${presenterMode ? 'text-presenter-sm' : 'text-sm'}
    ${highContrast ? 'text-white' : 'text-gray-700'}
  `;

  return (
    <div className="space-y-4">
      {/* Password Input */}
      <div>
        <label htmlFor={passwordId} className={labelClasses}>
          كلمة مرور تجريبية
        </label>
        <div className="flex flex-wrap items-stretch gap-2">
          <input
            id={passwordId}
            dir="auto"
            autoCapitalize="none"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="اكتب كلمة مرور خيالية"
            className={inputClasses}
            aria-describedby={`${passwordId}-help`}
            autoComplete="off"
            spellCheck="false"
          />
          <div className="flex shrink-0 gap-1">
            {/* Show/Hide Toggle */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={buttonClasses}
              aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
            >
              {showPassword ? 'إخفاء' : 'إظهار'}
            </button>
            {/* Clear Button */}
            {password && (
              <button
                type="button"
                onClick={() => setPassword('')}
                className={buttonClasses}
                aria-label="مسح كلمة المرور"
              >
                مسح
              </button>
            )}
          </div>
        </div>
        <p
          id={`${passwordId}-help`}
          className={`mt-1 ${presenterMode ? 'text-presenter-sm' : 'text-xs'} ${
            highContrast ? 'text-gray-300' : 'text-gray-500'
          }`}
        >
          {FICTIONAL_PASSWORD_WARNING}
        </p>
      </div>

      {/* Sample Passwords and Passphrase Buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <button
            type="button"
            id={`${passwordId}-samples`}
            onClick={() => setShowSamples(!showSamples)}
            className={`${buttonClasses} w-full text-start flex justify-between items-center`}
            aria-expanded={showSamples}
            aria-haspopup="listbox"
          >
            <span>أمثلة لكلمات المرور</span>
            <span className={`transition-transform ${showSamples ? 'rotate-180' : ''}`}>
              <span aria-hidden="true">▼</span>
            </span>
          </button>

          {showSamples && (
            <ul
              className={`absolute z-10 w-full mt-1 rounded-lg shadow-lg border-2 max-h-64 overflow-y-auto
                ${highContrast ? 'bg-gray-900 border-white' : 'bg-white border-gray-200'}`}
              role="listbox"
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setShowSamples(false);
                  document.getElementById(`${passwordId}-samples`)?.focus();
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
                    {sample.label} · <bdi dir="auto">{sample.value}</bdi>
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
            className={`${buttonClasses} flex items-center gap-2`}
            aria-haspopup="dialog"
          >
            <span>مولّد عبارات المرور</span>
          </button>
        )}
      </div>
    </div>
  );
}
