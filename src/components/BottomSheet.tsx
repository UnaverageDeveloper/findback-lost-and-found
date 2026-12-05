import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  title: ReactNode;
  closeLabel: string;
  maxHeightClass?: string;
  children: ReactNode;
}

export function BottomSheet({
  isOpen,
  onClose,
  titleId,
  title,
  closeLabel,
  maxHeightClass = 'max-h-[90dvh]',
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="fixed inset-0 bg-black/40 animate-backdrop-enter"
        onClick={onClose}
        aria-hidden="true"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 w-full max-w-md ${maxHeightClass} overflow-y-auto rounded-t-[24px] bg-surface-lowest border-t border-outline-variant shadow-2xl px-4 pt-2.5 pb-6 flex flex-col gap-3.5 animate-sheet-enter`}
      >
        <div
          className="w-10 h-1 rounded-full bg-outline-variant mx-auto shrink-0"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-2">
          <div id={titleId} className="min-w-0">
            {title}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-low text-on-surface hover:bg-surface-container active:scale-[0.96] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {children}
      </section>
    </div>
  );
}
