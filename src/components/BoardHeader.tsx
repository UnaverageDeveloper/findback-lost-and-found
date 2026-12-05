import {
  BookOpen,
  Briefcase,
  Cpu,
  GlassWater,
  KeyRound,
  PackageCheck,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { CategoryFilter, CategoryId, FilterTab } from '../types/lostAndFound';
import { CATEGORIES } from '../data/sampleItems';

interface BoardHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeTab: FilterTab;
  onTabChange: (tab: FilterTab) => void;
  activeCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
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

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-outline-variant/80 px-4 pt-3 pb-3 flex flex-col gap-3">
      {/* Single Brand Anchor + Privacy Relay Indicator */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[10px] bg-primary text-on-primary flex items-center justify-center shrink-0">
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

        <span
          title="In-app message relay keeps phone numbers and emails private"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant text-on-surface-variant shrink-0"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-found" strokeWidth={2} aria-hidden="true" />
          <span className="font-body text-[12px] font-semibold leading-[16px]">
            Relay Safe
          </span>
        </span>
      </div>

      {/* Instant Search Bar */}
      <div className="relative flex items-center gap-2 w-full px-3 py-2 rounded-[12px] bg-surface-lowest border border-outline-variant focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-colors duration-120 ease-out">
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
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full text-on-surface-variant hover:bg-surface-low active:scale-[0.95] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Segmented Status Filter + Returned Archive Tab (nested radius 12px - 4px = 8px) */}
      <div
        role="tablist"
        aria-label="Filter items by status"
        className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.25fr)] gap-1 p-1 rounded-[12px] bg-surface-low border border-outline-variant/70"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center justify-center gap-1 min-h-[38px] px-1.5 py-1.5 rounded-[8px] text-[12px] font-semibold leading-[16px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98] ${
                isSelected
                  ? 'bg-surface-lowest text-on-surface shadow-[0_1px_2px_rgba(26,28,30,0.08)]'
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
        <button
          type="button"
          aria-pressed={activeCategory === 'all'}
          onClick={() => onCategoryChange('all')}
          className={`inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full text-[12px] font-semibold leading-[16px] whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            activeCategory === 'all'
              ? 'bg-primary text-on-primary'
              : 'bg-surface-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-low'
          }`}
        >
          All items
        </button>

        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category.id];
          const isSelected = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onCategoryChange(category.id)}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-[12px] font-semibold leading-[16px] whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-low'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span>{category.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
