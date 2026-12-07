import { useLayoutEffect, useRef, useState } from 'react';
import { Monitor, Moon, Search, Sun, X } from 'lucide-react';
import type { FilterId } from '../data/projects';
import type { ThemePreference } from '../hooks/useTheme';

export type SortOrder = 'featured' | 'track' | 'alpha';

interface FilterOption {
  id: FilterId;
  label: string;
  count: number;
}

interface LibraryToolbarProps {
  filters: FilterOption[];
  activeFilter: FilterId;
  onSelectFilter: (id: FilterId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  themePreference: ThemePreference;
  onThemeChange: (pref: ThemePreference) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export function LibraryToolbar({
  filters,
  activeFilter,
  onSelectFilter,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  themePreference,
  onThemeChange,
  searchInputRef,
}: LibraryToolbarProps) {
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    const activeEl = tabRefs.current[activeFilter];
    const container = tabListRef.current;
    if (!activeEl || !container) return;

    const update = () => {
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      });
    };

    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [activeFilter, filters]);

  const themeOptions: Array<{ id: ThemePreference; label: string; icon: typeof Sun }> = [
    { id: 'light', label: 'Light theme', icon: Sun },
    { id: 'dark', label: 'Dark theme', icon: Moon },
    { id: 'system', label: 'System theme', icon: Monitor },
  ];

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      {/* Category segmented filter tabs with sliding active indicator */}
      <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Filter projects by category"
          className="relative inline-flex items-center gap-0.5 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1"
        >
          {indicator.ready && (
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${indicator.left}px)`,
                width: `${indicator.width}px`,
              }}
              className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-[8px] bg-[var(--surface)] shadow-[var(--shadow-soft)] transition-[transform,width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          )}

          {filters.map((item) => {
            const isActive = item.id === activeFilter;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectFilter(item.id)}
                className={`relative z-10 inline-flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] text-[var(--text-tertiary)] tabular-nums">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search, Sort, and Light/Dark/System Theme Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] sm:w-[230px] sm:flex-initial">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter projects, tags…"
            aria-label="Filter projects by name, track, or tag"
            className="h-10 w-full rounded-[12px] border border-[var(--border)] bg-[var(--surface)] pr-8 pl-8.5 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors duration-150 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-tertiary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <label className="sr-only" htmlFor="project-sort">
          Sort projects
        </label>
        <select
          id="project-sort"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOrder)}
          className="h-10 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors duration-150 hover:border-[var(--text-tertiary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
        >
          <option value="featured">Featured first</option>
          <option value="track">Track order</option>
          <option value="alpha">A–Z</option>
        </select>

        {/* Explicit Light / Dark / System selector per Transitions.dev notes */}
        <div
          role="group"
          aria-label="Theme mode"
          className="inline-flex h-10 items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
        >
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = themePreference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onThemeChange(opt.id)}
                aria-label={opt.label}
                aria-pressed={active}
                title={opt.label}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-[8px] cursor-pointer transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
