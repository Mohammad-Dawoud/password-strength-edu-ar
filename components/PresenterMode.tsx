'use client';

import Icon from './Icon';

interface PresenterModeProps {
  presenterMode: boolean;
  setPresenterMode: (value: boolean) => void;
  hackerMode: boolean;
  setHackerMode: (value: boolean) => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  showNotes: boolean;
  setShowNotes: (value: boolean) => void;
}

/**
 * Presenter mode controls for workshop settings.
 * Provides toggles for big typography, appearance, and fullscreen.
 */
export default function PresenterMode({
  presenterMode,
  setPresenterMode,
  hackerMode,
  setHackerMode,
  isFullscreen,
  toggleFullscreen,
  showNotes,
  setShowNotes,
}: PresenterModeProps) {
  return (
    <div role="group" aria-label="وضع العرض" className="lab-tools">
      {/* Presenter Mode Toggle */}
      <button
        onClick={() => setPresenterMode(!presenterMode)}
        className="lab-tool lab-with-icon"
        aria-pressed={presenterMode}
        aria-label={presenterMode ? 'إيقاف تكبير النص' : 'تكبير النص'}
      >
        <Icon name="text" /> <span className="lab-tool-label">تكبير النص</span>
      </button>

      <button
        onClick={() => setHackerMode(!hackerMode)}
        className="lab-tool lab-with-icon"
        aria-pressed={hackerMode}
        title={hackerMode ? 'المظهر الداكن مفعّل' : 'المظهر الفاتح مفعّل'}
      >
        <Icon name={hackerMode ? 'sun' : 'moon'} /> <span className="lab-tool-label">تغيير المظهر</span>
      </button>

      {/* Fullscreen Toggle */}
      <button
        onClick={toggleFullscreen}
        className="lab-tool lab-with-icon"
        aria-pressed={isFullscreen}
        aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'تشغيل ملء الشاشة'}
      >
        <Icon name="fullscreen" /> <span className="lab-tool-label">{isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}</span>
      </button>
      <button
        onClick={() => setShowNotes(!showNotes)}
        className="lab-tool lab-with-icon"
        aria-expanded={showNotes}
        aria-controls="speaker-notes"
      >
        <Icon name="notes" /> <span className="lab-tool-label">ملاحظات مقدّم العرض</span>
      </button>
    </div>
  );
}
