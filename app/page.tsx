'use client';

import { useState, useCallback, useEffect, type KeyboardEvent } from 'react';
import { FICTIONAL_PASSWORD_WARNING } from '@/utils/constants';
import PasswordMeterCompact from '@/components/PasswordMeterCompact';
import PresenterMode from '@/components/PresenterMode';
import ChallengeGame from '@/components/ChallengeGame';
import SpeakerNotes from '@/components/SpeakerNotes';

/**
 * Main page component for the Password Strength Meter demo.
 * Manages global state for presenter mode and high contrast settings.
 */
export default function Home() {
  // Presenter mode state
  const [presenterMode, setPresenterMode] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  // Active tab for navigation
  const [activeTab, setActiveTab] = useState<'meter' | 'challenge'>('meter');

  const handleTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let nextTab: typeof activeTab;
    switch (event.key) {
      case 'Home':
        nextTab = 'meter';
        break;
      case 'End':
        nextTab = 'challenge';
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        nextTab = activeTab === 'meter' ? 'challenge' : 'meter';
        break;
      default:
        return;
    }
    event.preventDefault();
    setActiveTab(nextTab);
    document.getElementById(`${nextTab}-tab`)?.focus();
  };

  const [fullscreenError, setFullscreenError] = useState(false);

  useEffect(() => {
    const updateFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    setFullscreenError(false);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      setFullscreenError(true);
    }
  }, []);

  // Build class names based on mode
  const containerClasses = `
    min-h-screen transition-all duration-300 flex flex-col
    ${presenterMode ? 'presenter-mode' : ''}
    ${highContrast ? 'high-contrast bg-black' : 'bg-gray-50'}
    ${isFullscreen ? 'fullscreen-mode' : ''}
  `;

  const cardClasses = `
    card rounded-lg shadow-lg transition-all duration-300 flex-1 overflow-auto
    ${highContrast ? 'bg-gray-900 border-2 border-white' : 'bg-white border border-gray-200'}
    ${presenterMode ? 'p-6' : 'p-4'}
  `;

  const textClasses = highContrast ? 'text-white' : 'text-gray-900';
  const mutedTextClasses = highContrast ? 'text-gray-300' : 'text-gray-600';

  return (
    <div className={containerClasses}>
      <div className="w-full max-w-3xl mx-auto px-4 py-4 flex flex-col h-full">
        {/* Compact Header */}
        <header className="text-center mb-3 flex-shrink-0">
          <h1
            className={`font-bold ${textClasses} ${
              presenterMode ? 'text-presenter-xl' : 'text-2xl'
            }`}
          >
            مختبر كلمات المرور
          </h1>
          <p
            className={`${mutedTextClasses} ${
              presenterMode ? 'text-presenter-sm' : 'text-sm'
            }`}
          >
            معرض التكنولوجيا المدرسي
          </p>
        </header>

        {/* Compact Privacy Notice */}
        <div
          className={`mb-3 px-3 py-2 rounded-lg border flex-shrink-0 ${
            highContrast
              ? 'bg-blue-900 border-blue-400 text-blue-100'
              : 'bg-blue-50 border-blue-200 text-blue-800'
          } ${presenterMode ? 'text-sm' : 'text-xs'}`}
          role="alert"
        >
          <strong>{FICTIONAL_PASSWORD_WARNING}</strong>
          <p className="mt-1">يُحسب مستوى القوة في هذا المتصفح. لا تُحفَظ مدخلاتك ولا تُرسل خارج التطبيق.</p>
        </div>

        {/* Presenter controls */}
        <div className="flex-shrink-0 mb-3">
          <PresenterMode
            presenterMode={presenterMode}
            setPresenterMode={setPresenterMode}
            highContrast={highContrast}
            setHighContrast={setHighContrast}
            isFullscreen={isFullscreen}
            toggleFullscreen={toggleFullscreen}
            showNotes={showNotes}
            setShowNotes={setShowNotes}
          />
          {fullscreenError && <p role="alert" className={`mt-2 text-sm ${textClasses}`}>يتعذّر فتح ملء الشاشة في هذا المتصفح.</p>}
        </div>

        {/* Speaker Notes Panel */}
        {showNotes && (
          <div className="flex-shrink-0 mb-3">
            <SpeakerNotes
              highContrast={highContrast}
              presenterMode={presenterMode}
            />
          </div>
        )}

        {/* Tab Navigation - Compact */}
        <div className="flex gap-2 mb-3 flex-shrink-0 w-full" role="tablist" aria-label="أقسام المختبر" onKeyDown={handleTabKey}>
          <button
            role="tab"
            id="meter-tab"
            aria-controls="meter-panel"
            aria-selected={activeTab === 'meter'}
            tabIndex={activeTab === 'meter' ? 0 : -1}
            onClick={() => setActiveTab('meter')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-medium transition-all text-sm ${
              activeTab === 'meter'
                ? highContrast
                  ? 'bg-white text-black'
                  : 'bg-blue-600 text-white'
                : highContrast
                  ? 'bg-gray-800 text-white border border-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            مقياس قوة كلمة المرور
          </button>
          <button
            role="tab"
            id="challenge-tab"
            aria-controls="challenge-panel"
            aria-selected={activeTab === 'challenge'}
            tabIndex={activeTab === 'challenge' ? 0 : -1}
            onClick={() => setActiveTab('challenge')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-medium transition-all text-sm ${
              activeTab === 'challenge'
                ? highContrast
                  ? 'bg-white text-black'
                  : 'bg-blue-600 text-white'
                : highContrast
                  ? 'bg-gray-800 text-white border border-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            تحدي كلمات المرور
          </button>
        </div>

        {/* Main Content - Fills remaining space */}
        <main className="flex-1 min-h-0">
          <div
            className={cardClasses}
            role="tabpanel"
            id="meter-panel"
            aria-labelledby="meter-tab"
            hidden={activeTab !== 'meter'}
          >
            {activeTab === 'meter' && (
              <PasswordMeterCompact presenterMode={presenterMode} highContrast={highContrast} />
            )}
          </div>
          <div
            className={cardClasses}
            role="tabpanel"
            id="challenge-panel"
            aria-labelledby="challenge-tab"
            hidden={activeTab !== 'challenge'}
          >
            {activeTab === 'challenge' && (
              <ChallengeGame presenterMode={presenterMode} highContrast={highContrast} />
            )}
          </div>
        </main>

        {/* Compact Footer */}
        <footer
          className={`mt-2 text-center flex-shrink-0 ${mutedTextClasses} text-xs`}
        >
          استخدم مدير كلمات المرور وفعّل التحقق بخطوتين.{' '}
          <span lang="en" dir="ltr">Password Security Lab</span>{' • '}
          <a
            href="https://github.com/baktistr/password-strength-demo"
            target="_blank"
            rel="noopener noreferrer"
            className={`underline ${highContrast ? 'text-blue-400' : 'text-blue-600'}`}
          >
            المشروع الأصلي على <span lang="en" dir="ltr">GitHub</span> <bdi dir="ltr">(baktistr)</bdi>
          </a>
        </footer>
      </div>
    </div>
  );
}
