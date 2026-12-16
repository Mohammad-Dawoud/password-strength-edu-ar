'use client';

import { useState, useCallback, useEffect, type KeyboardEvent } from 'react';
import Image from 'next/image';
import { FICTIONAL_PASSWORD_WARNING } from '@/utils/constants';
import PasswordMeterCompact from '@/components/PasswordMeterCompact';
import PresenterMode from '@/components/PresenterMode';
import ChallengeGame from '@/components/ChallengeGame';
import SpeakerNotes from '@/components/SpeakerNotes';
import Modal from '@/components/Modal';
import Icon from '@/components/Icon';
import GuessingSimulation from '@/components/GuessingSimulation';
import MatrixBackground from '@/components/MatrixBackground';
import CircuitDecoration from '@/components/CircuitDecoration';
import OfflineStatus from '@/components/OfflineStatus';
import { version } from '@/package.json';

const tabs = [
  { id: 'meter', label: 'مقياس قوة كلمة المرور', icon: 'meter' },
  { id: 'challenge', label: 'تحدي كلمات المرور', icon: 'trophy' },
  { id: 'simulation', label: 'محاكاة التخمين', icon: 'chart' },
] as const;
type LabTab = (typeof tabs)[number]['id'];

/**
 * Main page component for the Password Strength Meter demo.
 * Manages global state for presenter mode and high contrast settings.
 */
export default function Home() {
  // Presenter mode state
  const [presenterMode, setPresenterMode] = useState(false);
  const [hackerMode, setHackerMode] = useState(false);
  const [matrixPaused, setMatrixPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [challengeOpened, setChallengeOpened] = useState(false);

  // Active tab for navigation
  const [activeTab, setActiveTab] = useState<LabTab>('meter');

  const selectTab = (tab: LabTab) => {
    setActiveTab(tab);
    if (tab === 'challenge') setChallengeOpened(true);
  };

  const handleTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.findIndex((tab) => tab.id === activeTab);
    let nextTab: LabTab;
    switch (event.key) {
      case 'Home':
        nextTab = 'meter';
        break;
      case 'End':
        nextTab = tabs[tabs.length - 1].id;
        break;
      case 'ArrowLeft':
        nextTab = tabs[(index + 1) % tabs.length].id;
        break;
      case 'ArrowRight':
        nextTab = tabs[(index + tabs.length - 1) % tabs.length].id;
        break;
      default:
        return;
    }
    event.preventDefault();
    selectTab(nextTab);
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
    hackerMode && 'hacker-mode',
    isFullscreen && 'fullscreen-mode',
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses} data-active-tab={activeTab} onKeyDown={(event) => {
      if (event.defaultPrevented || event.key !== 'Escape' || !document.fullscreenElement) return;
      event.preventDefault();
      void document.exitFullscreen().catch(() => {
        if (document.fullscreenElement) setFullscreenError(true);
      });
    }}>
      {hackerMode ? <MatrixBackground paused={matrixPaused} /> : <CircuitDecoration />}
      <div className="lab-shell">
        <header className="lab-heading">
          <h1>مختبر كلمات المرور</h1>
          <p>اختبر قوة كلمات المرور وتعلّم كيف تجعلها أكثر أماناً</p>
        </header>
        <p className="lab-privacy" role="note" id="fictional-password-warning">
          <Icon name="warning" /> <span>{FICTIONAL_PASSWORD_WARNING}</span>
        </p>

        <div className="lab-workspace">
          <main className="lab-content">
            <div className="lab-tabs" role="tablist" aria-label="أقسام المختبر" onKeyDown={handleTabKey}>
              {tabs.map(({ id, label, icon }) => (
                <button key={id} type="button" role="tab" id={`${id}-tab`} aria-controls={`${id}-panel`}
                  aria-selected={activeTab === id} tabIndex={activeTab === id ? 0 : -1}
                  onClick={() => selectTab(id)} className="lab-tab">
                  <Icon name={icon} /> {label}
                </button>
              ))}
            </div>
            <div
              className="lab-panel"
              role="tabpanel"
              id="meter-panel"
              aria-labelledby="meter-tab"
              hidden={activeTab !== 'meter'}
            >
              {activeTab === 'meter' && (
                <PasswordMeterCompact presenterMode={presenterMode} />
              )}
            </div>
            <div
              className="lab-panel"
              role="tabpanel"
              id="challenge-panel"
              aria-labelledby="challenge-tab"
              hidden={activeTab !== 'challenge'}
            >
              {challengeOpened && <ChallengeGame presenterMode={presenterMode} />}
            </div>
            <div className="lab-panel" role="tabpanel" id="simulation-panel"
              aria-labelledby="simulation-tab" hidden={activeTab !== 'simulation'}>
              <GuessingSimulation />
            </div>
          </main>

          <aside className="lab-toolbar" aria-label="أدوات المختبر">
            <PresenterMode
              presenterMode={presenterMode}
              setPresenterMode={setPresenterMode}
              hackerMode={hackerMode}
              setHackerMode={setHackerMode}
              isFullscreen={isFullscreen}
              toggleFullscreen={toggleFullscreen}
              onOpenNotes={() => setShowNotes(true)}
            />
            <button type="button" className="lab-tool lab-with-icon" aria-haspopup="dialog" onClick={() => setShowAbout(true)}>
              <Icon name="info" /> <span className="lab-tool-label">حول المشروع</span>
            </button>
            {hackerMode && (
              <button type="button" className="lab-tool lab-with-icon matrix-toggle"
                aria-label="إيقاف حركة الخلفية" aria-pressed={matrixPaused}
                onClick={() => setMatrixPaused(value => !value)}>
                <Icon name={matrixPaused ? 'play' : 'pause'} />
                <span className="lab-tool-label">{matrixPaused ? 'شغّل حركة الخلفية' : 'أوقف حركة الخلفية'}</span>
              </button>
            )}
            {fullscreenError && <p role="alert" className="text-sm">يتعذّر فتح ملء الشاشة في هذا المتصفح.</p>}
          </aside>
        </div>
        <Modal isOpen={showNotes} onClose={() => setShowNotes(false)} title="ملاحظات مقدّم العرض"
          presenterMode={presenterMode} wide>
          <SpeakerNotes />
        </Modal>
        <Modal isOpen={showAbout} onClose={() => setShowAbout(false)} title="حول المشروع"
          presenterMode={presenterMode}>
          <div className="lab-about space-y-3">
            <p>مختبر كلمات المرور مشروع تعليمي تفاعلي يساعد الطلاب والزوار على فهم قوة كلمات المرور من خلال التجربة والمنافسة والمحاكاة الرياضية.</p>
            <section className="about-section">
              <h3>أدوات المختبر</h3>
              <ul>
                <li><Icon name="meter" /><span><strong>المقياس</strong> يحلّل القوة ويكشف الأنماط ونقاط الضعف.</span></li>
                <li><Icon name="wand" /><span><strong>المولّد</strong> ينشئ كلمات وعبارات مرور عشوائية بخيارات متنوّعة.</span></li>
                <li><Icon name="trophy" /><span><strong>التحدي</strong> يختبر معرفتك في لعبة تفاعلية من أربعة أمثلة.</span></li>
                <li><Icon name="chart" /><span><strong>المحاكاة</strong> توضّح العلاقة بين الطول وعدد الاحتمالات والزمن النظري.</span></li>
              </ul>
            </section>
            <section className="about-section">
              <h3 className="lab-with-icon"><Icon name="lock" /> الخصوصية والأمان</h3>
              <p>يعمل التقييم والتوليد والحساب داخل المتصفح دون إنترنت. لا يحفظ المختبر الكلمات المدخلة أو المولّدة ولا يرسلها إلى خادم خارجي.</p>
            </section>
            <div className="lab-credit">
              <p dir="ltr" className="flex items-center justify-center gap-2 text-center font-bold">
                <span lang="en">Made By M.S.D</span>
                <svg viewBox="0 0 24 12" width="24" height="12" role="img" aria-label="علم فلسطين" className="shrink-0">
                  <path fill="#000" d="M0 0h24v4H0z" />
                  <path fill="#FFF" d="M0 4h24v4H0z" />
                  <path fill="#007A3D" d="M0 8h24v4H0z" />
                  <path fill="#CE1126" d="m0 0 9 6-9 6z" />
                </svg>
              </p>
              <p className="lab-muted mt-1 text-center text-sm">النسخة العربية <bdi dir="ltr">{version}</bdi></p>
              <div className="my-3 flex justify-center">
                <a href="https://github.com/Mohammad-Dawoud/password-strength-edu-ar" target="_blank"
                  rel="noopener noreferrer" className="lab-button lab-with-icon">
                  <Icon name="github" fill="currentColor" stroke="none" />
                  <span>مستودع المشروع على <bdi lang="en">GitHub</bdi></span>
                </a>
              </div>
            </div>
          </div>
        </Modal>
      </div>
      <aside className="lab-mobile-exhibit" aria-label="تجربة المختبر على الهاتف">
        <OfflineStatus />
        <a className="lab-mobile-exhibit-card" href="https://passwordlabar.netlify.app"
          target="_blank" rel="noopener noreferrer">
          <Image src="/exhibit-mobile-qr.svg" width={111} height={111} alt="" />
          <span>جرّب المختبر على هاتفك</span>
        </a>
        <div className="lab-mobile-exhibit-host">
          <Image src="/netlify-logo.svg" width={66} height={17} alt="Netlify" />
        </div>
      </aside>
    </div>
  );
}
