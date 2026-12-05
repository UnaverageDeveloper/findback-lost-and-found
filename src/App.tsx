import { useEffect, useMemo, useState } from 'react';
import { ArchiveRestore, Plus, SearchX } from 'lucide-react';
import type {
  BoardItem,
  CategoryFilter,
  FilterTab,
  ItemMessage,
  MatchSuggestion,
} from './types/lostAndFound';
import { CATEGORY_LABELS } from './data/sampleItems';
import { findPossibleMatches } from './utils/matching';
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

interface ToastState {
  message: string;
  undoItems?: BoardItem[];
}

export function App() {
  const [items, setItems] = useState<BoardItem[]>(() => loadBoardItems());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  const [isPostOpen, setIsPostOpen] = useState(false);
  const [connectItemId, setConnectItemId] = useState<string | null>(null);
  const [reviewMatchId, setReviewMatchId] = useState<string | null>(null);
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
    return items.filter((item) => {
      if (activeTab === 'all') {
        if (item.status === 'returned') return false;
      } else if (item.status !== activeTab) {
        return false;
      }

      if (activeCategory !== 'all' && item.category !== activeCategory) {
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
  }, [items, activeTab, activeCategory, searchQuery]);

  const connectItem = useMemo(
    () => items.find((i) => i.id === connectItemId) ?? null,
    [items, connectItemId]
  );

  const reviewMatch = useMemo(
    () => possibleMatches.find((m) => m.id === reviewMatchId) ?? null,
    [possibleMatches, reviewMatchId]
  );

  function handleAddItem(newItem: BoardItem) {
    const nextItems = [newItem, ...items];
    setItems(nextItems);
    setIsPostOpen(false);
    if (activeTab === 'returned') {
      setActiveTab('all');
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
      message: `Moved "${target.title}" to Returned archive.`,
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
      message: 'Marked matched pair as returned.',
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

  function handleSendMessage(itemId: string, senderAlias: string, text: string) {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;

    const newMessage: ItemMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderAlias,
      text,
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
  }

  function handleResetSampleData() {
    const seeded = resetBoardToSamples();
    setItems(seeded);
    setActiveTab('all');
    setActiveCategory('all');
    setSearchQuery('');
    setMatchBannerIndex(0);
    setToast({ message: 'Restored sample Indian school & colony board.' });
  }

  const sectionHeading =
    activeTab === 'returned'
      ? 'Returned archive'
      : activeTab === 'lost'
        ? 'Lost reports'
        : activeTab === 'found'
          ? 'Found items'
          : 'Recent board posts';

  return (
    <div className="min-h-screen w-full bg-[#E8E3D9]">
      <div className="min-h-screen max-w-md mx-auto bg-surface text-on-surface flex flex-col relative pb-24 sm:border-x sm:border-outline-variant/80 sm:shadow-[0_6px_32px_rgba(26,28,30,0.06)]">
        <BoardHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          counts={counts}
        />

        <main className="flex-1 px-4 pt-4 flex flex-col gap-4">
          {activeTab !== 'returned' && (
            <PossibleMatchBanner
              matches={possibleMatches}
              activeIndex={matchBannerIndex}
              onChangeIndex={setMatchBannerIndex}
              onReviewMatch={(match) => setReviewMatchId(match.id)}
            />
          )}

          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[16px] font-semibold leading-[22px] text-on-surface">
              {sectionHeading}
            </h2>
            <span className="font-mono text-[12px] font-medium text-on-surface-variant tabular-nums">
              {filteredItems.length}{' '}
              {filteredItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {filteredItems.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  match={matchByItemId.get(item.id)}
                  onConnect={(target) => setConnectItemId(target.id)}
                  onMarkReturned={handleMarkReturned}
                  onRestoreActive={handleRestoreActive}
                  onReviewMatch={(match) => setReviewMatchId(match.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4 gap-2.5 rounded-[16px] bg-surface-low border border-outline-variant">
              <SearchX
                className="w-9 h-9 text-on-surface-variant"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <h3 className="font-headline text-[16px] font-semibold text-on-surface">
                {activeTab === 'returned'
                  ? 'No returned items match'
                  : 'No matching items found'}
              </h3>
              <p className="font-body text-[13px] text-on-surface-variant max-w-[30ch]">
                {searchQuery || activeCategory !== 'all'
                  ? 'Try clearing your search or switching back to All items.'
                  : activeTab === 'returned'
                    ? 'Items marked as returned move here once reunited with their owners.'
                    : 'Everything on the board has been claimed or archived.'}
              </p>
              {(searchQuery || activeCategory !== 'all' || activeTab !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setActiveTab('all');
                  }}
                  className="mt-1 inline-flex items-center justify-center min-h-[40px] px-4 py-1.5 rounded-full bg-primary text-on-primary text-[13px] font-semibold cursor-pointer hover:bg-primary-container active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Show all active items
                </button>
              )}
            </div>
          )}

          <footer className="pt-2 pb-4 flex items-center justify-between gap-2 text-[12px] text-on-surface-variant border-t border-outline-variant/50 mt-2">
            <span>Private relay · No phone or email exposed</span>
            <button
              type="button"
              onClick={handleResetSampleData}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline underline-offset-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <ArchiveRestore className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Reset sample data</span>
            </button>
          </footer>
        </main>

        {/* Prominent Floating '+ Report Item' Pill Button */}
        <div className="fixed bottom-5 inset-x-0 z-30 pointer-events-none max-w-md mx-auto px-4 flex justify-end">
          <button
            type="button"
            onClick={() => setIsPostOpen(true)}
            className="pointer-events-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full bg-primary text-on-primary shadow-[0_6px_20px_rgba(0,50,75,0.28)] hover:bg-primary-container active:scale-[0.97] transition-[background-color,transform] duration-120 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Plus className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
            <span className="font-body text-[14px] font-semibold leading-[18px]">
              Report Item
            </span>
          </button>
        </div>

        {/* Non-blocking Status / Undo Toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 inset-x-0 z-40 max-w-md mx-auto px-4 pointer-events-none"
          >
            <div className="pointer-events-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[12px] bg-inverse-surface text-inverse-on-surface shadow-lg">
              <span className="font-body text-[13px] leading-[18px]">
                {toast.message}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {toast.undoItems && (
                  <button
                    type="button"
                    onClick={() => {
                      if (toast.undoItems) setItems(toast.undoItems);
                      setToast(null);
                    }}
                    className="font-body text-[12px] font-semibold text-inverse-primary hover:underline cursor-pointer"
                  >
                    Undo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="font-body text-[12px] font-medium text-inverse-on-surface/80 hover:text-inverse-on-surface cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        <PostItemModal
          isOpen={isPostOpen}
          onClose={() => setIsPostOpen(false)}
          onSubmitItem={handleAddItem}
        />

        <ConnectDrawer
          item={connectItem}
          onClose={() => setConnectItemId(null)}
          onSendMessage={handleSendMessage}
          onMarkReturned={handleMarkReturned}
        />

        <MatchReviewDrawer
          match={reviewMatch}
          onClose={() => setReviewMatchId(null)}
          onConnectItem={(target) => setConnectItemId(target.id)}
          onResolvePair={handleResolvePair}
        />
      </div>
    </div>
  );
}

export default App;
