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
    <section
      role="region"
      aria-label="Possible match alert"
      className="rounded-[16px] bg-found-container text-on-found-container border border-found/30 p-3.5 flex flex-col gap-2.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-full bg-found/15 text-found flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-body text-[14px] font-semibold leading-[18px] text-on-found-container">
                Possible Match!
              </h2>
              {matches.length > 1 && (
                <span className="font-mono text-[11px] font-medium text-on-found-container/80 tabular-nums">
                  {safeIndex + 1} of {matches.length}
                </span>
              )}
            </div>
            <p className="font-body text-[13px] leading-[18px] text-on-found-container/90 mt-0.5">
              <span className="font-semibold">{current.lostItem.title}</span>
              {' '}matches{' '}
              <span className="font-semibold">{current.foundItem.title}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onReviewMatch(current)}
          className="inline-flex items-center justify-center min-h-[36px] px-3.5 py-1.5 rounded-full bg-found text-on-found text-[12px] font-semibold shrink-0 cursor-pointer hover:opacity-90 active:scale-[0.97] transition-[opacity,transform] duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-found focus-visible:ring-offset-2 focus-visible:ring-offset-found-container"
        >
          Review
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 pl-9">
        <div className="flex items-center gap-1.5 flex-wrap">
          {current.matchedKeywords.slice(0, 3).map((keyword) => (
            <span
              key={keyword}
              className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-lowest/75 border border-found/20 font-mono text-[11px] font-medium text-on-found-container"
            >
              {keyword}
            </span>
          ))}
        </div>

        {matches.length > 1 && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              aria-label="Previous match"
              onClick={() =>
                onChangeIndex((safeIndex - 1 + matches.length) % matches.length)
              }
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-lowest/70 text-on-found-container hover:bg-surface-lowest active:scale-[0.97] transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-found"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next match"
              onClick={() => onChangeIndex((safeIndex + 1) % matches.length)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-lowest/70 text-on-found-container hover:bg-surface-lowest active:scale-[0.97] transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-found"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
