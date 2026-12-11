'use client';

interface PresenterModeProps {
  presenterMode: boolean;
  setPresenterMode: (value: boolean) => void;
  highContrast: boolean;
  setHighContrast: (value: boolean) => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  showNotes: boolean;
  setShowNotes: (value: boolean) => void;
}

/**
 * Presenter mode controls for workshop settings.
 * Provides toggles for big typography, high contrast, and fullscreen.
 */
export default function PresenterMode({
  presenterMode,
  setPresenterMode,
  highContrast,
  setHighContrast,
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
        className="lab-tool"
        aria-pressed={presenterMode}
        aria-label={presenterMode ? 'إيقاف تكبير النص' : 'تكبير النص'}
      >
        تكبير النص
      </button>

      {/* High Contrast Toggle */}
      <button
        onClick={() => setHighContrast(!highContrast)}
        className="lab-tool"
        aria-pressed={highContrast}
        aria-label={highContrast ? 'إيقاف التباين العالي' : 'تشغيل التباين العالي'}
      >
        تباين عالٍ
      </button>

      {/* Fullscreen Toggle */}
      <button
        onClick={toggleFullscreen}
        className="lab-tool"
        aria-pressed={isFullscreen}
        aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'تشغيل ملء الشاشة'}
      >
        {isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
      </button>
      <button
        onClick={() => setShowNotes(!showNotes)}
        className="lab-tool"
        aria-expanded={showNotes}
        aria-controls="speaker-notes"
      >
        ملاحظات مقدّم العرض
      </button>
    </div>
  );
}
