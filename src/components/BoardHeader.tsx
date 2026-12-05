import { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  Cpu,
  GlassWater,
  KeyRound,
  MapPin,
  PackageCheck,
  Search,
  X,
} from 'lucide-react';
import type {
  CategoryFilter,
  CategoryId,
  FilterTab,
  LocationHotspot,
} from '../types/lostAndFound';
import { CATEGORIES } from '../data/sampleItems';

interface BoardHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeTab: FilterTab;
  onTabChange: (tab: FilterTab) => void;
  activeCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  hotspots: LocationHotspot[];
  activeHotspot: string;
  onHotspotChange: (hotspotId: string) => void;
  counts: {
    all: number;
    lost: number;
    found: number;
    returned: number;
  };
}

const CATEGORY_ICONS: Record<CategoryId, typeof GlassWater> = {
  bottles: GlassWater,
  electronics: Cpu,
  keys_ids: KeyRound,
  books_eyewear: BookOpen,
  bags_other: Briefcase,
};

export function BoardHeader({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  activeCategory,
  onCategoryChange,
  hotspots,
  activeHotspot,
  onHotspotChange,
  counts,
}: BoardHeaderProps) {
  const tabs: Array<{
    id: FilterTab;
    label: string;
    count: number;
    dotClass?: string;
  }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'lost', label: 'Lost', count: counts.lost, dotClass: 'bg-lost' },
    { id: 'found', label: 'Found', count: counts.found, dotClass: 'bg-found' },
    { id: 'returned', label: 'Returned', count: counts.returned },
  ];

  const tabRefs = useRef<Record<FilterTab, HTMLButtonElement | null>>({
    all: null,
    lost: null,
    found: null,
    returned: null,
  });

  const [pillMetrics, setPillMetrics] = useState<{
    x: number;
    width: number;
  } | null>(null);

  useLayoutEffect(() => {
    const activeEl = tabRefs.current[activeTab];
    if (!activeEl) return;

    const updateMetrics = () => {
      const width = activeEl.offsetWidth;
      if (width > 0) {
        // Tab track has p-1 (4px padding), so offsetLeft - 4 aligns relative to inner track
        setPillMetrics({ x: Math.max(0, activeEl.offsetLeft - 4), width });
      }
    };

    updateMetrics();
    window.addEventListener('resize', updateMetrics);
    return () => window.removeEventListener('resize', updateMetrics);
  }, [activeTab, counts.all, counts.lost, counts.found, counts.returned]);

  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F0]/85 backdrop-blur-md border-b border-outline-variant/80 shadow-[0_1px_12px_rgba(26,28,30,0.04)] px-4 pt-3 pb-3 flex flex-col gap-3">
      {/* Single Brand Anchor + Tactile Lost / Found / Reunited Breakdown Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[10px] bg-primary text-on-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] flex items-center justify-center shrink-0">
            <PackageCheck className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-headline text-[20px] font-bold leading-[24px] tracking-[-0.15px] text-on-surface">
              FindBack
            </h1>
            <p className="font-body text-[13px] leading-[18px] text-on-surface-variant truncate">
              Oakridge School &amp; Colony
            </p>
          </div>
        </div>

        <motion.div
          key={`${counts.lost}-${counts.found}-${counts.returned}`}
          initial={{ scale: 0.96 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 460, damping: 26 }}
          aria-label={`${counts.lost} Lost, ${counts.found} Found, ${counts.returned} Reunited`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-lowest/90 border border-outline-variant text-on-surface shadow-[0_1px_2px_rgba(26,28,30,0.05)] shrink-0"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-found shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span className="font-mono text-[11px] font-semibold leading-[16px] tabular-nums whitespace-nowrap">
            {counts.lost} Lost · {counts.found} Found · {counts.returned} Reunited
          </span>
        </motion.div>
      </div>

      {/* Instant Search Bar */}
      <div className="relative flex items-center gap-2 w-full px-3 py-2 rounded-[12px] bg-surface-lowest/95 border border-outline-variant focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-colors duration-120 ease-out">
        <label htmlFor="board-search" className="sr-only">
          Search lost or found items
        </label>
        <Search
          className="w-[18px] h-[18px] text-on-surface-variant shrink-0"
          strokeWidth={1.9}
          aria-hidden="true"
        />
        <input
          id="board-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search Milton bottle, Casio, keys, Block B..."
          className="w-full bg-transparent border-0 p-0 font-body text-[14px] leading-[20px] text-on-surface placeholder:text-on-surface-variant/80 focus:outline-none focus:ring-0"
        />
        {searchQuery.length > 0 && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full text-on-surface-variant hover:bg-surface-low shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        )}
      </div>

      {/* Segmented Status Filter + Returned Archive Tab (scroll-independent horizontal spring indicator) */}
      <div
        role="tablist"
        aria-label="Filter items by status"
        className="relative grid grid-cols-[minmax(0,0.85fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.25fr)] gap-1 p-1 rounded-[12px] bg-surface-low/90 border border-outline-variant/75"
      >
        {pillMetrics && (
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ x: pillMetrics.x, width: pillMetrics.width }}
            transition={{
              type: 'spring',
              stiffness: 520,
              damping: 38,
              mass: 0.7,
            }}
            className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-[8px] bg-surface-lowest shadow-[0_1px_3px_rgba(26,28,30,0.09)]"
          />
        )}

        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onTabChange(tab.id)}
              className={`relative z-10 flex items-center justify-center gap-1 min-h-[38px] px-1.5 py-1.5 rounded-[8px] text-[12px] font-semibold leading-[16px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-120 ${
                isSelected
                  ? pillMetrics
                    ? 'text-on-surface'
                    : 'bg-surface-lowest text-on-surface shadow-[0_1px_3px_rgba(26,28,30,0.09)]'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.dotClass && (
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${tab.dotClass}`}
                  aria-hidden="true"
                />
              )}
              <span>{tab.label}</span>
              <span className="font-mono text-[11px] font-medium opacity-80 tabular-nums shrink-0">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Horizontal Category Filter Pills */}
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5"
        role="group"
        aria-label="Filter by category"
      >
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          aria-pressed={activeCategory === 'all'}
          onClick={() => onCategoryChange('all')}
          className={`inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full text-[12px] font-semibold leading-[16px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            activeCategory === 'all'
              ? 'bg-primary text-on-primary shadow-[0_1px_4px_rgba(0,50,75,0.2)]'
              : 'bg-surface-lowest/90 text-on-surface-variant border border-outline-variant hover:bg-surface-low'
          }`}
        >
          All items
        </motion.button>

        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category.id];
          const isSelected = activeCategory === category.id;
          return (
            <motion.button
              key={category.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              aria-pressed={isSelected}
              onClick={() => onCategoryChange(category.id)}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-[12px] font-semibold leading-[16px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'bg-primary text-on-primary shadow-[0_1px_4px_rgba(0,50,75,0.2)]'
                  : 'bg-surface-lowest/90 text-on-surface-variant border border-outline-variant hover:bg-surface-low'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span>{category.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Quick Location Hotspot Filter Bar (dynamically derived from active items) */}
      {hotspots.length > 0 && activeTab !== 'returned' && (
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pt-0.5"
          role="group"
          aria-label="Filter by location hotspot"
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            aria-pressed={activeHotspot === 'all'}
            onClick={() => onHotspotChange('all')}
            className={`inline-flex items-center gap-1 min-h-[30px] px-2.5 py-1 rounded-full text-[11px] font-semibold leading-[14px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeHotspot === 'all'
                ? 'bg-secondary-container text-on-secondary-container border border-secondary/30'
                : 'bg-surface-low/80 text-on-surface-variant border border-outline-variant/80 hover:bg-surface-container'
            }`}
          >
            <MapPin className="w-3 h-3 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>All Spots</span>
          </motion.button>

          {hotspots.map((spot) => {
            const isSelected = activeHotspot === spot.id;
            return (
              <motion.button
                key={spot.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                aria-pressed={isSelected}
                onClick={() => onHotspotChange(spot.id)}
                className={`inline-flex items-center gap-1 min-h-[30px] px-2.5 py-1 rounded-full text-[11px] font-semibold leading-[14px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected
                    ? 'bg-secondary-container text-on-secondary-container border border-secondary/30'
                    : 'bg-surface-low/80 text-on-surface-variant border border-outline-variant/80 hover:bg-surface-container'
                }`}
              >
                <span>{spot.label}</span>
                <span className="font-mono text-[10px] opacity-75 tabular-nums">
                  {spot.count}
                </span>
              </motion.button>
            );
          })}
        </div>
      )}
    </header>
  );
}
