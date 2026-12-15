'use client';

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  presenterMode: boolean;
  wide?: boolean;
}

/**
 * Reusable modal component with accessibility support.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  presenterMode,
  wide = false,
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

    const controls = Array.from(modalRef.current?.querySelectorAll<HTMLElement>(
      'button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href], details > summary:first-of-type, [tabindex]',
    ) ?? []).filter((control) => control.tabIndex >= 0 && !control.matches(':disabled') && control.getClientRects().length);
    if (!controls.length) return;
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

  const overlayClasses = 'lab-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4';

  const modalClasses = `
    relative w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90dvh] sm:max-h-[80dvh] overflow-auto overscroll-contain rounded-2xl shadow-sm
    lab-dialog
    ${presenterMode ? 'p-6' : 'p-4 sm:p-5'}
  `;

  const titleClasses = `
    font-bold ${wide ? '' : 'mb-4 pe-8'}
    text-gray-900
    ${presenterMode ? 'text-presenter-lg' : 'text-xl'}
  `;

  const closeButtonClasses = `
    absolute top-4 end-4 w-8 h-8 rounded-full flex items-center justify-center
    transition-colors
    bg-gray-100 text-gray-600 hover:bg-gray-200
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
        <div className={wide ? 'lab-dialog-heading' : undefined}>
          <button
            onClick={onClose}
            className={wide ? 'lab-notes-close' : closeButtonClasses}
            aria-label="إغلاق النافذة"
          >
            ✕
          </button>
          <h2 id={titleId} className={titleClasses}>
            {title}
          </h2>
        </div>
        {children}
      </div>
    </div>
  );
}
