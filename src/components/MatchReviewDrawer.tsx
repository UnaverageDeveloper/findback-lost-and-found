import { CheckCircle2, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import type { BoardItem, MatchSuggestion } from '../types/lostAndFound';
import { formatRelativeTime } from '../utils/timeFormat';
import { BottomSheet } from './BottomSheet';
import { ItemThumbnail } from './ItemThumbnail';
import { StatusBadge } from './StatusBadge';

interface MatchReviewDrawerProps {
  match: MatchSuggestion | null;
  onClose: () => void;
  onConnectItem: (item: BoardItem) => void;
  onResolvePair: (lostId: string, foundId: string) => void;
}

export function MatchReviewDrawer({
  match,
  onClose,
  onConnectItem,
  onResolvePair,
}: MatchReviewDrawerProps) {
  if (!match) return null;

  return (
    <BottomSheet
      onClose={onClose}
      titleId="match-review-title"
      closeLabel="Close match review"
      title={
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-found-container text-found flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <h2 className="font-headline text-[18px] font-semibold leading-[24px] text-on-surface">
            Possible Match Review
          </h2>
        </div>
      }
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-body text-[12px] text-on-surface-variant">
            Matched on:
          </span>
          {match.matchedKeywords.map((kw) => (
            <span
              key={kw}
              className="px-2 py-0.5 rounded-full bg-found-container text-on-found-container font-mono text-[11px] font-medium border border-found/25"
            >
              {kw}
            </span>
          ))}
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-found text-on-found font-mono text-[11px] font-semibold tabular-nums shrink-0">
          {match.confidencePercent}% match
        </span>
      </div>

      {/* Stacked Linear Comparison (Mobile Linearity) */}
      {[match.foundItem, match.lostItem].map((pairItem) => {
        const isFound = pairItem.status === 'found';
        return (
          <div
            key={pairItem.id}
            className="p-3 rounded-[14px] bg-surface border border-outline-variant flex flex-col gap-2.5"
          >
            <div className="flex items-start gap-3">
              <ItemThumbnail item={pairItem} size="sm" />
              <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={pairItem.status} />
                  <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                    {formatRelativeTime(pairItem.createdAt)}
                  </span>
                </div>
                <h3 className="font-headline text-[15px] font-semibold text-on-surface">
                  {pairItem.title}
                </h3>
                <p className="font-body text-[12px] text-on-surface-variant flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{pairItem.location}</span>
                </p>
                {pairItem.description && (
                  <p className="font-body text-[12px] text-on-surface-variant/90 mt-0.5">
                    {pairItem.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/60">
              <span className="font-body text-[12px] text-on-surface-variant">
                Posted by {pairItem.postedBy}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onConnectItem(pairItem);
                }}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-primary text-on-primary text-[12px] font-semibold cursor-pointer hover:bg-primary-container active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <MessageCircle className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                <span>{isFound ? 'This is mine' : 'I found this'}</span>
              </button>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => {
          onResolvePair(match.lostItem.id, match.foundItem.id);
          onClose();
        }}
        className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-5 py-2.5 rounded-full bg-found text-on-found text-[14px] font-semibold cursor-pointer hover:opacity-95 active:scale-[0.98] transition-opacity duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-found focus-visible:ring-offset-2"
      >
        <CheckCircle2 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        <span>Confirm reunited &amp; mark pair returned</span>
      </button>
    </BottomSheet>
  );
}
