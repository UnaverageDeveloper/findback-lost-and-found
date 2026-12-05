import { useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, X } from 'lucide-react';
import type { BoardItem } from '../types/lostAndFound';
import { formatRelativeTime } from '../utils/timeFormat';
import { ItemThumbnail } from './ItemThumbnail';
import { StatusBadge } from './StatusBadge';

interface PhotoLightboxProps {
  item: BoardItem;
  onClose: () => void;
}

export function PhotoLightbox({ item, onClose }: PhotoLightboxProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        aria-hidden="true"
      />

      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightbox-title"
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{
          opacity: 0,
          scale: 0.94,
          y: 8,
          transition: { duration: 0.14, ease: 'easeOut' },
        }}
        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
        className="relative z-10 w-full max-w-md rounded-[20px] bg-surface-lowest border border-outline-variant shadow-2xl overflow-hidden flex flex-col"
      >
        <header className="flex items-start justify-between gap-3 p-4 border-b border-outline-variant/60">
          <div className="min-w-0 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <StatusBadge status={item.status} />
              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                {formatRelativeTime(item.createdAt)}
              </span>
            </div>
            <h2
              id="lightbox-title"
              className="font-headline text-[17px] font-semibold leading-[22px] text-on-surface"
            >
              {item.title}
            </h2>
            <p className="font-body text-[12px] text-on-surface-variant flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span className="truncate">{item.location}</span>
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onClose}
            aria-label="Close photo preview"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-low text-on-surface hover:bg-surface-container shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </header>

        <div className="p-4 bg-surface-low/60 flex items-center justify-center">
          {item.photoUrl ? (
            <img
              src={item.photoUrl}
              alt={item.photoAlt || item.title}
              className="w-full max-h-[60dvh] object-contain rounded-[14px] bg-surface-lowest border border-outline-variant/60"
            />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center [&>div]:w-44 [&>div]:h-44 [&>div]:rounded-[16px]">
              <ItemThumbnail item={item} size="md" />
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}
