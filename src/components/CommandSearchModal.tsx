import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { PROJECTS, type ProjectEntry } from '../data/projects';

interface CommandSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectEntry) => void;
}

export function CommandSearchModal({
  isOpen,
  onClose,
  onSelectProject,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PROJECTS;
    return PROJECTS.filter((p) => {
      const haystack = `${p.title} ${p.summary} ${p.trackLabel} ${p.tags.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onSelectProject(results[activeIndex]);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, results, activeIndex, onClose, onSelectProject]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search projects"
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="animate-backdrop fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      <div className="animate-workbench relative z-10 w-full max-w-[560px] overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-overlay)]">
        <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any of the 27 projects…"
            className="w-full bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] text-[var(--text-tertiary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-[13px] text-[var(--text-secondary)]">
              No projects match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((project, idx) => {
              const highlighted = idx === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelectProject(project);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left cursor-pointer transition-colors duration-100 ${
                    highlighted
                      ? 'bg-[var(--surface-subtle)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                        {project.title}
                      </span>
                      {project.featured && (
                        <span className="text-[11px] font-medium text-[var(--accent)]">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-[var(--text-tertiary)]">
                      {project.trackLabel} · {project.tags.join(' · ')}
                    </div>
                  </div>
                  <ArrowUpRight
                    className={`h-4 w-4 shrink-0 transition-opacity ${
                      highlighted ? 'text-[var(--accent)] opacity-100' : 'opacity-30'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 px-4 py-2 text-[11px] text-[var(--text-tertiary)]">
          <span>↑↓ Navigate · Enter Open preview</span>
          <span className="font-mono tabular-nums">{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
