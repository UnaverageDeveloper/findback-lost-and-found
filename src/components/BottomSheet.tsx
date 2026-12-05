import { useEffect, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  onClose: () => void;
  titleId: string;
  title: ReactNode;
  closeLabel: string;
  maxHeightClass?: string;
  children: ReactNode;
}

export function BottomSheet({
  onClose,
  titleId,
  title,
  closeLabel,
  maxHeightClass = 'max-h-[90dvh]',
  children,
}: BottomSheetProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ y: '100%', opacity: 0.92 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{
          y: '100%',
          opacity: 0.85,
          transition: { duration: 0.16, ease: 'easeOut' },
        }}
        transition={{
          type: 'spring',
          stiffness: 420,
          damping: 38,
          mass: 0.85,
        }}
        className={`relative z-10 w-full max-w-md ${maxHeightClass} overflow-y-auto rounded-t-[24px] bg-surface-lowest border-t border-outline-variant shadow-2xl px-4 pt-2.5 pb-6 flex flex-col gap-3.5 will-change-transform`}
      >
        <div
          className="w-10 h-1 rounded-full bg-outline-variant mx-auto shrink-0"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-2">
          <div id={titleId} className="min-w-0">
            {title}
          </div>
          <motion.button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            whileTap={{ scale: 0.92 }}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-low text-on-surface hover:bg-surface-container cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </div>

        {children}
      </motion.section>
    </div>
  );
}
