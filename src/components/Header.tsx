import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import type { FilterId } from '../data/projects';

interface HeaderProps {
  activeFilter: FilterId;
  onSelectFilter: (filter: FilterId) => void;
  onOpenCommandSearch: () => void;
}

export function Header({
  activeFilter,
  onSelectFilter,
  onOpenCommandSearch,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateToSection = (sectionId: string, filter?: FilterId) => {
    if (filter) {
      onSelectFilter(filter);
    }
    setMobileMenuOpen(false);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--background)]/92 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectFilter('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-heading text-[15px] font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
        >
          Frontend Library
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[13px] font-medium"
        >
          <button
            type="button"
            onClick={() => navigateToSection('library', 'all')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
              activeFilter === 'all'
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Library
          </button>
          <button
            type="button"
            onClick={() => navigateToSection('library', 'featured')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
              activeFilter === 'featured'
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Featured
          </button>
          <button
            type="button"
            onClick={() => navigateToSection('tracks')}
            className="whitespace-nowrap shrink-0 cursor-pointer text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
          >
            Tracks
          </button>
          <button
            type="button"
            onClick={() => navigateToSection('repairs')}
            className="whitespace-nowrap shrink-0 cursor-pointer text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
          >
            Repairs
          </button>
        </nav>

        {/* Zone 3: Single primary action (+ compact mobile menu trigger on small screens) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCommandSearch}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--brand-primary)] px-4 text-[12.5px] font-medium text-[var(--brand-contrast)] whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 hover:opacity-90 active:scale-[0.98]"
            aria-label="Open quick project search"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quick Search</span>
            <kbd className="hidden sm:inline-block font-mono text-[11px] opacity-70">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] md:hidden cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="animate-crossfade border-t border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => navigateToSection('library', 'all')}
              className="flex h-10 items-center rounded-[10px] px-3 text-left text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              Library
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('library', 'featured')}
              className="flex h-10 items-center rounded-[10px] px-3 text-left text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              Featured
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('tracks')}
              className="flex h-10 items-center rounded-[10px] px-3 text-left text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              Tracks
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('repairs')}
              className="flex h-10 items-center rounded-[10px] px-3 text-left text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              Repairs
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
