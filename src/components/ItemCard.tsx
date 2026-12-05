import { motion } from 'motion/react';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  RotateCcw,
  Share2,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import type { BoardItem, MatchSuggestion } from '../types/lostAndFound';
import { CATEGORY_LABELS } from '../data/sampleItems';
import { formatRelativeTime } from '../utils/timeFormat';
import { ItemThumbnail } from './ItemThumbnail';
import { StatusBadge } from './StatusBadge';

interface ItemCardProps {
  item: BoardItem;
  match?: MatchSuggestion;
  onConnect: (item: BoardItem) => void;
  onMarkReturned: (itemId: string) => void;
  onRestoreActive: (itemId: string) => void;
  onShareAlert: (item: BoardItem) => void;
  onInspectPhoto: (item: BoardItem) => void;
  onReviewMatch?: (match: MatchSuggestion) => void;
}

export function ItemCard({
  item,
  match,
  onConnect,
  onMarkReturned,
  onRestoreActive,
  onShareAlert,
  onInspectPhoto,
  onReviewMatch,
}: ItemCardProps) {
  const isReturned = item.status === 'returned';
  const connectLabel =
    item.status === 'found'
      ? 'This is mine'
      : item.status === 'lost'
        ? 'I found this'
        : 'View notes';

  const messageCount = item.messages.length;
  const isActiveMatch = Boolean(match && !isReturned);

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 0.96,
        transition: { duration: 0.13, ease: 'easeOut' },
      }}
      transition={{
        type: 'spring',
        stiffness: 460,
        damping: 34,
        mass: 0.75,
        opacity: { duration: 0.13 },
      }}
      data-testid={`item-card-${item.id}`}
      className={`flex flex-col gap-3 p-4 rounded-[16px] bg-surface-lowest border ${
        isReturned
          ? 'border-outline-variant/80 bg-surface-lowest/90'
          : isActiveMatch
            ? 'border-found/45 shadow-[0_1px_10px_rgba(4,120,87,0.06)]'
            : 'border-outline-variant'
      }`}
    >
      <div className="flex items-start gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onInspectPhoto(item)}
          aria-label={`Inspect photo for ${item.title}`}
          className="relative group shrink-0 rounded-[12px] cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <ItemThumbnail item={item} size="md" />
          {item.photoUrl && (
            <span
              className="pointer-events-none absolute bottom-1 right-1 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity duration-120"
              aria-hidden="true"
            >
              <ZoomIn className="w-3 h-3" strokeWidth={2.2} />
            </span>
          )}
        </motion.button>

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <StatusBadge status={item.status} />
              {match && onReviewMatch && !isReturned && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onReviewMatch(match)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-found-container text-on-found-container border border-found/30 text-[11px] font-semibold leading-[14px] hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-found"
                >
                  <Sparkles className="w-3 h-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Match</span>
                </motion.button>
              )}
            </div>

            <span className="font-mono text-[12px] font-medium leading-[16px] text-on-surface-variant tabular-nums shrink-0">
              {isReturned && item.returnedAt
                ? `Returned ${formatRelativeTime(item.returnedAt)}`
                : formatRelativeTime(item.createdAt)}
            </span>
          </div>

          <h3 className="font-headline text-[16px] font-semibold leading-[22px] text-on-surface">
            {item.title}
          </h3>

          <p className="font-body text-[13px] leading-[18px] text-on-surface-variant flex items-center gap-1 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span className="truncate">{item.location}</span>
          </p>

          {item.description && (
            <p className="font-body text-[13px] leading-[18px] text-on-surface-variant/90 line-clamp-2 mt-0.5">
              {item.description}
            </p>
          )}
        </div>
      </div>

      {/* Attribution & Category Meta Line (zero phone/email exposed) */}
      <div className="flex items-center justify-between gap-2 text-[12px] leading-[16px] text-on-surface-variant">
        <span className="truncate">
          Posted by <span className="font-medium text-on-surface">{item.postedBy}</span>
          {' · '}
          {CATEGORY_LABELS[item.category]}
        </span>
        {messageCount > 0 && (
          <span className="font-mono text-[11px] font-medium text-primary tabular-nums shrink-0">
            {messageCount} {messageCount === 1 ? 'note' : 'notes'}
          </span>
        )}
      </div>

      {/* Footer Actions: Secondary actions + Primary CTA */}
      <footer className="flex items-center justify-between gap-2 pt-2.5 border-t border-outline-variant/60">
        {!isReturned ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onMarkReturned(item.id)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-full bg-surface-low text-on-surface-variant border border-outline-variant/80 text-[12px] font-semibold leading-[16px] whitespace-nowrap cursor-pointer hover:bg-surface-container hover:text-on-surface transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <CheckCircle2 className="w-4 h-4 text-found shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Mark returned</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => onShareAlert(item)}
              aria-label="Share alert"
              title="Share WhatsApp / colony alert"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-low text-on-surface-variant border border-outline-variant/80 shrink-0 cursor-pointer hover:bg-surface-container hover:text-primary transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Share2 className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
            </motion.button>
          </div>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onRestoreActive(item.id)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-full bg-surface-low text-on-surface-variant border border-outline-variant/80 text-[12px] font-semibold leading-[16px] cursor-pointer hover:bg-surface-container hover:text-on-surface transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Restore active</span>
          </motion.button>
        )}

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => onConnect(item)}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full text-[12px] font-semibold leading-[16px] cursor-pointer transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
            isReturned
              ? 'bg-surface-low text-primary border border-outline-variant hover:bg-surface-container'
              : 'bg-primary text-on-primary hover:bg-primary-container'
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>{connectLabel}</span>
        </motion.button>
      </footer>
    </motion.article>
  );
}
