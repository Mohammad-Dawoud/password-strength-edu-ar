'use client';

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  highContrast: boolean;
  presenterMode: boolean;
}

/**
 * Reusable modal component with accessibility support.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  highContrast,
  presenterMode,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement;
    modalRef.current?.focus();

    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [isOpen]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;

    const controls = modalRef.current?.querySelectorAll<HTMLElement>(
      'button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href]',
    );
    if (!controls?.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === modalRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || active === modalRef.current)) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!isOpen) return null;

  const overlayClasses = 'fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-sm';

  const modalClasses = `
    relative w-full max-w-lg max-h-[90vh] sm:max-h-[80vh] overflow-auto rounded-xl shadow-2xl
    ${highContrast ? 'bg-gray-900 border-2 border-white' : 'bg-white border border-gray-200'}
    ${presenterMode ? 'p-6' : 'p-4 sm:p-5'}
  `;

  const titleClasses = `
    font-bold mb-4 pe-8
    ${highContrast ? 'text-white' : 'text-gray-900'}
    ${presenterMode ? 'text-presenter-lg' : 'text-xl'}
  `;

  const closeButtonClasses = `
    absolute top-4 end-4 w-8 h-8 rounded-full flex items-center justify-center
    transition-colors
    ${highContrast ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
    ${presenterMode ? 'text-lg' : 'text-base'}
  `;

  return (
    <div 
      className={overlayClasses} 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={modalRef}
        className={modalClasses}
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <button
          onClick={onClose}
          className={closeButtonClasses}
          aria-label="إغلاق النافذة"
        >
          ✕
        </button>
        <h2 id={titleId} className={titleClasses}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
