import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { MatchSuggestion } from '../types/lostAndFound';

interface PossibleMatchBannerProps {
  matches: MatchSuggestion[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onReviewMatch: (match: MatchSuggestion) => void;
}

export function PossibleMatchBanner({
  matches,
  activeIndex,
  onChangeIndex,
  onReviewMatch,
}: PossibleMatchBannerProps) {
  if (matches.length === 0) return null;

  const safeIndex = Math.min(activeIndex, matches.length - 1);
  const current = matches[safeIndex];

  return (
    <motion.section
      role="region"
      aria-label="Possible match alert"
      initial={{ opacity: 0, y: -8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className="relative rounded-[16px] p-[1.5px] overflow-hidden bg-found/25 shadow-[0_2px_14px_rgba(4,120,87,0.1)]"
    >
      {/* Magic UI-Style Rotating Border Beam */}
      <div
        className="pointer-events-none absolute -inset-[120%] border-beam-conic"
        aria-hidden="true"
      />

      <div className="relative rounded-[14.5px] bg-found-container text-on-found-container p-3.5 flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-full bg-found/15 text-found flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-found opacity-65" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-found" />
                </span>
                <h2 className="font-body text-[14px] font-semibold leading-[18px] text-on-found-container">
                  Possible Match!
                </h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-found text-on-found font-mono text-[11px] font-semibold leading-[14px] tabular-nums">
                  {current.confidencePercent}% match
                </span>
                {matches.length > 1 && (
                  <span className="font-mono text-[11px] font-medium text-on-found-container/80 tabular-nums">
                    {safeIndex + 1} of {matches.length}
                  </span>
                )}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={current.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  className="font-body text-[13px] leading-[18px] text-on-found-container/90 mt-0.5"
                >
                  <span className="font-semibold">{current.lostItem.title}</span>
                  {' '}matches{' '}
                  <span className="font-semibold">{current.foundItem.title}</span>
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 520, damping: 28 }}
            onClick={() => onReviewMatch(current)}
            className="inline-flex items-center justify-center min-h-[36px] px-3.5 py-1.5 rounded-full bg-found text-on-found text-[12px] font-semibold shrink-0 cursor-pointer shadow-[0_1px_4px_rgba(4,120,87,0.25)] hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-found focus-visible:ring-offset-2 focus-visible:ring-offset-found-container"
          >
            Review
          </motion.button>
        </div>

        <div className="flex items-center justify-between gap-2 pl-9">
          <div className="flex items-center gap-1.5 flex-wrap">
            {current.matchedKeywords.slice(0, 3).map((keyword) => (
              <span
                key={keyword}
                className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-lowest/85 border border-found/25 font-mono text-[11px] font-medium text-on-found-container"
              >
                {keyword}
              </span>
            ))}
          </div>

          {matches.length > 1 && (
            <div className="flex items-center gap-1 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                aria-label="Previous match"
                onClick={() =>
                  onChangeIndex((safeIndex - 1 + matches.length) % matches.length)
                }
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-lowest/75 text-on-found-container hover:bg-surface-lowest cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-found"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                aria-label="Next match"
                onClick={() => onChangeIndex((safeIndex + 1) % matches.length)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-lowest/75 text-on-found-container hover:bg-surface-lowest cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-found"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
