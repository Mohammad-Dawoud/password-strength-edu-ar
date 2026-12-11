'use client';

import { useState, useCallback, useEffect, type KeyboardEvent } from 'react';
import { FICTIONAL_PASSWORD_WARNING } from '@/utils/constants';
import PasswordMeterCompact from '@/components/PasswordMeterCompact';
import PresenterMode from '@/components/PresenterMode';
import ChallengeGame from '@/components/ChallengeGame';
import SpeakerNotes from '@/components/SpeakerNotes';
import Modal from '@/components/Modal';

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
  const [showAbout, setShowAbout] = useState(false);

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

  const containerClasses = [
    'lab',
    presenterMode && 'presenter-mode',
    highContrast && 'high-contrast',
    isFullscreen && 'fullscreen-mode',
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses}>
      <div className="lab-shell">
        <header className="lab-heading">
          <h1>مختبر كلمات المرور</h1>
          <p>اختبر قوة كلمات المرور وتعلّم كيف تجعلها أكثر أماناً</p>
        </header>
        <p className="lab-privacy" role="note">{FICTIONAL_PASSWORD_WARNING}</p>

        <div className="lab-toolbar">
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
          {fullscreenError && <p role="alert" className="mt-2 text-sm">يتعذّر فتح ملء الشاشة في هذا المتصفح.</p>}
        </div>

        {/* Speaker Notes Panel */}
        {showNotes && (
          <div>
            <SpeakerNotes
              highContrast={highContrast}
              presenterMode={presenterMode}
            />
          </div>
        )}

        {/* Tab Navigation - Compact */}
        <div className="lab-tabs" role="tablist" aria-label="أقسام المختبر" onKeyDown={handleTabKey}>
          <button
            role="tab"
            id="meter-tab"
            aria-controls="meter-panel"
            aria-selected={activeTab === 'meter'}
            tabIndex={activeTab === 'meter' ? 0 : -1}
            onClick={() => setActiveTab('meter')}
            className="lab-tab"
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
            className="lab-tab"
          >
            تحدي كلمات المرور
          </button>
        </div>

        {/* Main Content - Fills remaining space */}
        <main className="flex-1 min-h-0">
          <div
            className="lab-panel"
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
            className="lab-panel"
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

        <footer className="lab-footer">
          <button type="button" className="lab-about" aria-haspopup="dialog" onClick={() => setShowAbout(true)}>
            حول المشروع
          </button>
        </footer>
        <Modal isOpen={showAbout} onClose={() => setShowAbout(false)} title="حول المشروع"
          presenterMode={presenterMode} highContrast={highContrast}>
          <p>تجربة تعليمية لمعرض التكنولوجيا المدرسي.</p>
          <p className="mt-2">يحسب المتصفح الدرجة. لا تُحفَظ المدخلات ولا تُرسل خارج التطبيق.</p>
          <p className="mt-4">
            مشتق من مشروع <bdi lang="en">Password Strength Meter</bdi> للمطوّر{' '}
            <a href="https://github.com/baktistr/password-strength-demo" target="_blank" rel="noopener noreferrer" className="underline">
              <bdi>baktistr</bdi>
            </a>.
          </p>
        </Modal>
      </div>
    </div>
  );
}
