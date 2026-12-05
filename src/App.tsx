import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArchiveRestore,
  ArrowUpDown,
  CheckCircle2,
  Plus,
  SearchX,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  BoardItem,
  CategoryFilter,
  FilterTab,
  ItemMessage,
  MatchSuggestion,
} from './types/lostAndFound';
import { CATEGORY_LABELS } from './data/sampleItems';
import { extractLocationHotspots, itemMatchesHotspot } from './utils/hotspots';
import { findPossibleMatches } from './utils/matching';
import { shareOrCopyItemAlert } from './utils/shareAlert';
import {
  loadBoardItems,
  resetBoardToSamples,
  saveBoardItems,
} from './utils/storage';
import { BoardHeader } from './components/BoardHeader';
import { PossibleMatchBanner } from './components/PossibleMatchBanner';
import { ItemCard } from './components/ItemCard';
import { ConnectDrawer } from './components/ConnectDrawer';
import { PostItemModal } from './components/PostItemModal';
import { MatchReviewDrawer } from './components/MatchReviewDrawer';
import { PhotoLightbox } from './components/PhotoLightbox';

interface ToastState {
  message: string;
  tone?: 'default' | 'celebration';
  undoItems?: BoardItem[];
}

const TAB_ORDER: FilterTab[] = ['all', 'lost', 'found', 'returned'];

export function App() {
  const [items, setItems] = useState<BoardItem[]>(() => loadBoardItems());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [tabDirection, setTabDirection] = useState<number>(1);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [activeHotspot, setActiveHotspot] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const [isPostOpen, setIsPostOpen] = useState(false);
  const [connectItemId, setConnectItemId] = useState<string | null>(null);
  const [reviewMatchId, setReviewMatchId] = useState<string | null>(null);
  const [lightboxItemId, setLightboxItemId] = useState<string | null>(null);
  const [matchBannerIndex, setMatchBannerIndex] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const res = saveBoardItems(items);
    if (!res.ok && res.error) {
      setToast({ message: res.error });
    }
  }, [items]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const counts = useMemo(() => {
    let lost = 0;
    let found = 0;
    let returned = 0;
    for (const item of items) {
      if (item.status === 'lost') lost++;
      else if (item.status === 'found') found++;
      else returned++;
    }
    return {
      all: lost + found,
      lost,
      found,
      returned,
    };
  }, [items]);

  const possibleMatches = useMemo(() => findPossibleMatches(items), [items]);
  const hotspots = useMemo(() => extractLocationHotspots(items), [items]);

  useEffect(() => {
    if (
      activeHotspot !== 'all' &&
      !hotspots.some((spot) => spot.id === activeHotspot)
    ) {
      setActiveHotspot('all');
    }
  }, [hotspots, activeHotspot]);

  const matchByItemId = useMemo(() => {
    const map = new Map<string, MatchSuggestion>();
    for (const match of possibleMatches) {
      if (!map.has(match.lostItem.id)) map.set(match.lostItem.id, match);
      if (!map.has(match.foundItem.id)) map.set(match.foundItem.id, match);
    }
    return map;
  }, [possibleMatches]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matched = items.filter((item) => {
      if (activeTab === 'all') {
        if (item.status === 'returned') return false;
      } else if (item.status !== activeTab) {
        return false;
      }

      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }

      if (activeTab !== 'returned' && !itemMatchesHotspot(item, activeHotspot)) {
        return false;
      }

      if (!query) return true;
      const haystack = [
        item.title,
        item.description,
        item.location,
        item.postedBy,
        CATEGORY_LABELS[item.category],
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    return [...matched].sort((a, b) => {
      const aTime = Date.parse(a.createdAt) || 0;
      const bTime = Date.parse(b.createdAt) || 0;
      return sortOrder === 'newest' ? bTime - aTime : aTime - bTime;
    });
  }, [items, activeTab, activeCategory, activeHotspot, searchQuery, sortOrder]);

  const connectItem = useMemo(
    () => items.find((i) => i.id === connectItemId) ?? null,
    [items, connectItemId]
  );

  const reviewMatch = useMemo(
    () => possibleMatches.find((m) => m.id === reviewMatchId) ?? null,
    [possibleMatches, reviewMatchId]
  );

  const lightboxItem = useMemo(
    () => items.find((i) => i.id === lightboxItemId) ?? null,
    [items, lightboxItemId]
  );

  function handleTabChange(nextTab: FilterTab) {
    if (nextTab === activeTab) return;
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    setTabDirection(nextIdx >= prevIdx ? 1 : -1);
    setActiveTab(nextTab);
    if (typeof window !== 'undefined' && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }

  function handleClearAllFilters() {
    setSearchQuery('');
    setActiveCategory('all');
    setActiveHotspot('all');
    if (activeTab !== 'all') {
      handleTabChange('all');
    }
  }

  function handleAddItem(newItem: BoardItem) {
    const nextItems = [newItem, ...items];
    setItems(nextItems);
    setIsPostOpen(false);
    if (activeTab === 'returned') {
      handleTabChange('all');
    }

    const updatedMatches = findPossibleMatches(nextItems);
    const hasNewMatch = updatedMatches.some(
      (m) => m.lostItem.id === newItem.id || m.foundItem.id === newItem.id
    );
    if (hasNewMatch) {
      setMatchBannerIndex(0);
      setToast({
        message: 'Posted! A possible match was found on the board.',
      });
    } else {
      setToast({ message: `Posted "${newItem.title}" to the board.` });
    }
  }

  function handleMarkReturned(itemId: string) {
    const previous = items;
    const target = items.find((i) => i.id === itemId);
    if (!target || target.status === 'returned') return;

    const returnedAt = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, status: 'returned', returnedAt }
          : item
      )
    );
    setToast({
      message: `Reunited! "${target.title}" moved to Returned archive.`,
      tone: 'celebration',
      undoItems: previous,
    });
  }

  function handleResolvePair(lostId: string, foundId: string) {
    const previous = items;
    const returnedAt = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) =>
        item.id === lostId || item.id === foundId
          ? { ...item, status: 'returned', returnedAt }
          : item
      )
    );
    setToast({
      message: 'Reunited! Marked matched pair as returned.',
      tone: 'celebration',
      undoItems: previous,
    });
  }

  function handleRestoreActive(itemId: string) {
    const target = items.find((i) => i.id === itemId);
    if (!target || target.status !== 'returned') return;

    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, status: item.originalStatus, returnedAt: undefined }
          : item
      )
    );
    setToast({ message: `Restored "${target.title}" to active board.` });
  }

  function handleSendMessage(
    itemId: string,
    senderAlias: string,
    text: string,
    verificationAnswer?: string
  ) {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;

    const newMessage: ItemMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderAlias,
      text,
      verificationAnswer,
      createdAt: new Date().toISOString(),
      role: target.originalStatus === 'found' ? 'owner_claim' : 'finder_tip',
    };

    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, messages: [...item.messages, newMessage] }
          : item
      )
    );
    setToast({ message: 'Your message has successfully been sent.' });
  }

  async function handleShareItem(item: BoardItem) {
    const outcome = await shareOrCopyItemAlert(item);
    if (outcome === 'copied') {
      setToast({ message: 'Copied alert for WhatsApp / Colony group!' });
    } else if (outcome === 'shared') {
      setToast({ message: 'Shared colony/school alert!' });
    } else if (outcome === 'failed') {
      setToast({ message: 'Could not copy alert automatically.' });
    }
  }

  function handleResetSampleData() {
    const seeded = resetBoardToSamples();
    setItems(seeded);
    setTabDirection(-1);
    setActiveTab('all');
    setActiveCategory('all');
    setActiveHotspot('all');
    setSearchQuery('');
    setMatchBannerIndex(0);
    setToast({ message: 'Restored sample Indian school & colony board.' });
  }

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    activeCategory !== 'all' ||
    activeHotspot !== 'all' ||
    activeTab === 'lost' ||
    activeTab === 'found' ||
    (activeTab === 'returned' && counts.returned > 0);

  const sectionHeading =
    activeTab === 'returned'
      ? 'Returned archive'
      : activeTab === 'lost'
        ? 'Lost reports'
        : activeTab === 'found'
          ? 'Found items'
          : 'Recent board posts';

  const isCelebrationToast = toast?.tone === 'celebration';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-[#E8E3D9]">
        <div className="min-h-screen max-w-md mx-auto bg-surface text-on-surface flex flex-col relative pb-28 sm:border-x sm:border-outline-variant/80 sm:shadow-[0_6px_32px_rgba(26,28,30,0.06)]">
          <BoardHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            hotspots={hotspots}
            activeHotspot={activeHotspot}
            onHotspotChange={setActiveHotspot}
            counts={counts}
          />

          <main className="flex-1 px-4 pt-4 flex flex-col gap-4 overflow-x-hidden">
            <AnimatePresence initial={false}>
              {activeTab !== 'returned' && possibleMatches.length > 0 && (
                <PossibleMatchBanner
                  key="possible-match-banner"
                  matches={possibleMatches}
                  activeIndex={matchBannerIndex}
                  onChangeIndex={setMatchBannerIndex}
                  onReviewMatch={(match) => setReviewMatchId(match.id)}
                />
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-[16px] font-semibold leading-[22px] text-on-surface">
                {sectionHeading}
              </h2>
              <div className="flex items-center gap-2 shrink-0">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
                  }
                  aria-label={`Sort items: ${
                    sortOrder === 'newest' ? 'Newest first' : 'Urgent first'
                  }`}
                  className="inline-flex items-center gap-1 min-h-[28px] px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant/80 text-[11px] font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <ArrowUpDown className="w-3 h-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{sortOrder === 'newest' ? 'Newest first' : 'Urgent first'}</span>
                </motion.button>
                <span className="font-mono text-[12px] font-medium text-on-surface-variant tabular-nums">
                  {filteredItems.length}{' '}
                  {filteredItems.length === 1 ? 'item' : 'items'}
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait" custom={tabDirection} initial={false}>
              <motion.div
                key={activeTab}
                custom={tabDirection}
                initial={{ opacity: 0, x: tabDirection * 22 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{
                  opacity: 0,
                  x: tabDirection * -22,
                  transition: { duration: 0.11, ease: 'easeOut' },
                }}
                transition={{
                  type: 'spring',
                  stiffness: 460,
                  damping: 36,
                  mass: 0.7,
                  opacity: { duration: 0.14 },
                }}
              >
                {filteredItems.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {filteredItems.map((item) => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          match={matchByItemId.get(item.id)}
                          onConnect={(target) => setConnectItemId(target.id)}
                          onMarkReturned={handleMarkReturned}
                          onRestoreActive={handleRestoreActive}
                          onShareAlert={handleShareItem}
                          onInspectPhoto={(target) => setLightboxItemId(target.id)}
                          onReviewMatch={(match) => setReviewMatchId(match.id)}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-10 px-4 gap-2.5 rounded-[16px] bg-surface-low border border-outline-variant">
                    <SearchX
                      className="w-9 h-9 text-on-surface-variant"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <h3 className="font-headline text-[16px] font-semibold text-on-surface">
                      {hasActiveFilters
                        ? 'No items match these filters'
                        : activeTab === 'returned'
                          ? 'No returned items yet'
                          : 'No active items on the board'}
                    </h3>
                    <p className="font-body text-[13px] text-on-surface-variant max-w-[30ch]">
                      {hasActiveFilters
                        ? 'Clear one or more active filters to view all items on the board.'
                        : activeTab === 'returned'
                          ? 'Items marked as returned move here once reunited with their owners.'
                          : 'Everything on the board has been claimed or archived.'}
                    </p>
                    {hasActiveFilters && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={handleClearAllFilters}
                        className="mt-1 inline-flex items-center justify-center min-h-[40px] px-4 py-1.5 rounded-full bg-primary text-on-primary text-[13px] font-semibold cursor-pointer hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        Clear all filters
                      </motion.button>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <footer className="mt-3 pt-4 pb-2 border-t border-outline-variant/60 flex flex-col items-center gap-2.5 text-center">
              <p className="inline-flex items-center justify-center gap-1.5 font-body text-[12px] leading-[16px] text-on-surface-variant">
                <ShieldCheck className="w-3.5 h-3.5 text-found shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Private relay · No phone or email exposed</span>
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleResetSampleData}
                className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-surface-lowest border border-outline-variant text-[12px] font-semibold text-primary whitespace-nowrap shrink-0 cursor-pointer hover:bg-surface-low transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <ArchiveRestore className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>Reset sample data</span>
              </motion.button>
            </footer>
          </main>

          {/* KokonutUI-Style Floating '+ Report Item' Action Pill */}
          <div className="fixed bottom-5 inset-x-0 z-30 pointer-events-none max-w-md mx-auto px-4 flex justify-end">
            <motion.button
              type="button"
              onClick={() => setIsPostOpen(true)}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 500, damping: 28 }}
              className="pointer-events-auto relative overflow-hidden inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full bg-primary text-on-primary border border-white/15 shadow-[0_8px_24px_rgba(0,50,75,0.28)] hover:bg-primary-container cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <span
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent shimmer-sweep"
                aria-hidden="true"
              />
              <Plus className="relative z-10 w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
              <span className="relative z-10 font-body text-[14px] font-semibold leading-[18px]">
                Report Item
              </span>
            </motion.button>
          </div>

          {/* Non-blocking Status / Celebratory Reunited Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.message}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="fixed bottom-20 inset-x-0 z-40 max-w-md mx-auto px-4 pointer-events-none"
              >
                <div
                  className={`pointer-events-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[12px] shadow-lg ${
                    isCelebrationToast
                      ? 'bg-found text-on-found border border-white/20 shadow-[0_10px_28px_rgba(4,120,87,0.32)]'
                      : 'bg-inverse-surface text-inverse-on-surface'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isCelebrationToast && (
                      <motion.span
                        initial={{ scale: 0.5, rotate: -15 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                        className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />
                      </motion.span>
                    )}
                    {isCelebrationToast && (
                      <CheckCircle2 className="sr-only" aria-hidden="true" />
                    )}
                    <span className="font-body text-[13px] font-medium leading-[18px]">
                      {toast.message}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {toast.undoItems && (
                      <button
                        type="button"
                        onClick={() => {
                          if (toast.undoItems) setItems(toast.undoItems);
                          setToast(null);
                        }}
                        className={`font-body text-[12px] font-semibold hover:underline cursor-pointer ${
                          isCelebrationToast
                            ? 'text-white underline underline-offset-2'
                            : 'text-inverse-primary'
                        }`}
                      >
                        Undo
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setToast(null)}
                      className={`font-body text-[12px] font-medium cursor-pointer ${
                        isCelebrationToast
                          ? 'text-white/85 hover:text-white'
                          : 'text-inverse-on-surface/80 hover:text-inverse-on-surface'
                      }`}
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isPostOpen && (
              <PostItemModal
                key="post-item-modal"
                onClose={() => setIsPostOpen(false)}
                onSubmitItem={handleAddItem}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {connectItem && (
              <ConnectDrawer
                key={`connect-${connectItem.id}`}
                item={connectItem}
                onClose={() => setConnectItemId(null)}
                onSendMessage={handleSendMessage}
                onMarkReturned={handleMarkReturned}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {reviewMatch && (
              <MatchReviewDrawer
                key={`match-${reviewMatch.id}`}
                match={reviewMatch}
                onClose={() => setReviewMatchId(null)}
                onConnectItem={(target) => setConnectItemId(target.id)}
                onResolvePair={handleResolvePair}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {lightboxItem && (
              <PhotoLightbox
                key={`lightbox-${lightboxItem.id}`}
                item={lightboxItem}
                onClose={() => setLightboxItemId(null)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;
