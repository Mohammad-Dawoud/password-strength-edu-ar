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
  const buttonClasses = (active: boolean) => `
    px-4 py-2 rounded-lg font-medium transition-all text-sm
    ${active
      ? highContrast
        ? 'bg-white text-black'
        : 'bg-blue-600 text-white'
      : highContrast
        ? 'bg-gray-800 text-white border border-gray-600 hover:bg-gray-700'
        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
    }
  `;

  return (
    <div
      className={`mb-6 p-4 rounded-lg ${
        highContrast
          ? 'bg-gray-900 border border-gray-700'
          : 'bg-gray-100 border border-gray-200'
      }`}
    >
      <div role="group" aria-label="وضع العرض" className="flex flex-wrap items-center gap-2 sm:gap-3">
        {/* Presenter Mode Toggle */}
        <button
          onClick={() => setPresenterMode(!presenterMode)}
          className={buttonClasses(presenterMode)}
          aria-pressed={presenterMode}
          aria-label={presenterMode ? 'إيقاف تكبير النص' : 'تكبير النص'}
        >
          تكبير النص
        </button>

        {/* High Contrast Toggle */}
        <button
          onClick={() => setHighContrast(!highContrast)}
          className={buttonClasses(highContrast)}
          aria-pressed={highContrast}
          aria-label={highContrast ? 'إيقاف التباين العالي' : 'تشغيل التباين العالي'}
        >
          تباين عالٍ
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={toggleFullscreen}
          className={buttonClasses(isFullscreen)}
          aria-pressed={isFullscreen}
          aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'تشغيل ملء الشاشة'}
        >
          {isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
        </button>
        <button
          onClick={() => setShowNotes(!showNotes)}
          className={buttonClasses(showNotes)}
          aria-expanded={showNotes}
          aria-controls="speaker-notes"
        >
          ملاحظات مقدّم العرض
        </button>
      </div>
    </div>
  );
}
