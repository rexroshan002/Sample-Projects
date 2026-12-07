import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw, Wrench } from 'lucide-react';
import {
  PROJECTS,
  REPAIRED_PROJECTS,
  TRACKS,
  type FilterId,
  type ProjectEntry,
} from './data/projects';
import { useTheme } from './hooks/useTheme';
import { Header } from './components/Header';
import { LibraryToolbar, type SortOrder } from './components/LibraryToolbar';
import { ProjectCard } from './components/ProjectCard';
import { ProjectWorkbench } from './components/ProjectWorkbench';
import { CommandSearchModal } from './components/CommandSearchModal';
import { resolvePublicUrl } from './utils/paths';

const DEFAULT_TITLE = 'Frontend Practice Library — 26 Interactive Web Demos';
const DEFAULT_DESCRIPTION =
  'Explore 26 interactive HTML, CSS, and JavaScript web projects by Rex Roshan with live responsive viewports, source inspection, and extracted design rules.';

const LIBRARY_FAQ = [
  {
    question: 'What is included in the Frontend Practice Library?',
    answer:
      'The library includes 26 standalone, multi-stage interactive web applications built with vanilla HTML, CSS, and JavaScript across four tracks: UI Layouts (12), DOM Projects (6), Logic Apps (4), and Advanced UI (4), all accessible inside a live responsive workbench.',
  },
  {
    question: 'How do the interactive demos persist user state without a backend?',
    answer:
      'Every multi-stage workflow—including shopping bags, customizer builds, reading logs, CRM contacts, seeded game leaderboards, and kickoff receipts—persists client-side in browser localStorage with JSON, CSV, .ics, or .vcf export options.',
  },
  {
    question: 'Does the showcase hub work statically on GitHub Pages?',
    answer:
      'Yes. The production build uses relative asset paths, copies all 26 standalone demos into dist/demos, pre-generates static design-rules JSON files, and falls back seamlessly from Express API routes to static files so live previews, source inspection, and design-rules extraction work with zero server dependencies.',
  },
  {
    question: 'What accessibility and motion standards do the 26 projects follow?',
    answer:
      'All 26 projects pass a 6-point automated craft audit verifying CSS custom property design tokens, responsive media queries, semantic HTML landmarks with ARIA attributes, zero blocking alert() calls, zero placeholder Lorem ipsum copy, and prefers-reduced-motion support alongside muted-by-toggle Web Audio feedback.',
  },
];

export function App() {
  const { preference, setPreference } = useTheme();
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() => {
    const hash = window.location.hash;
    const match = /^#project=([a-z0-9-]+)$/.exec(hash);
    if (match && PROJECTS.some((p) => p.id === match[1])) {
      return match[1];
    }
    return null;
  });
  const [commandOpen, setCommandOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  // Sync URL hash, document.title, and meta description for SEO/AEO deep-linking
  useEffect(() => {
    const active = selectedProjectId
      ? PROJECTS.find((p) => p.id === selectedProjectId) ?? null
      : null;

    if (active) {
      window.history.replaceState(null, '', `#project=${active.id}`);
      document.title = `${active.title} — Frontend Practice Library`;
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) descMeta.setAttribute('content', active.summary);
    } else {
      if (window.location.hash.startsWith('#project=')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      document.title = DEFAULT_TITLE;
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) descMeta.setAttribute('content', DEFAULT_DESCRIPTION);
    }
  }, [selectedProjectId]);

  // Global Cmd/Ctrl+K and '/' keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
        return;
      }
      if (
        e.key === '/' &&
        !selectedProjectId &&
        !commandOpen &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProjectId, commandOpen]);

  const filterOptions = useMemo(() => {
    const countByTrack = (id: string) => PROJECTS.filter((p) => p.track === id).length;
    return [
      { id: 'all' as FilterId, label: 'All', count: PROJECTS.length },
      {
        id: 'featured' as FilterId,
        label: 'Featured',
        count: PROJECTS.filter((p) => p.featured).length,
      },
      ...TRACKS.map((t) => ({
        id: t.id as FilterId,
        label: t.shortLabel,
        count: countByTrack(t.id),
      })),
    ];
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = PROJECTS.filter((project) => {
      if (activeFilter === 'featured' && !project.featured) return false;
      if (activeFilter !== 'all' && activeFilter !== 'featured' && project.track !== activeFilter) {
        return false;
      }
      if (!q) return true;
      const searchable = `${project.title} ${project.summary} ${project.trackLabel} ${project.tags.join(' ')}`.toLowerCase();
      return searchable.includes(q);
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'featured') {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.index - b.index;
      }
      if (sortBy === 'alpha') {
        return a.title.localeCompare(b.title);
      }
      return a.index - b.index;
    });
  }, [activeFilter, searchQuery, sortBy]);

  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId]
  );

  // Navigate prev/next within current filtered list (or all projects if opened via Cmd+K)
  const navPool = useMemo(() => {
    if (!selectedProject) return filteredProjects;
    const inFiltered = filteredProjects.some((p) => p.id === selectedProject.id);
    return inFiltered ? filteredProjects : PROJECTS;
  }, [filteredProjects, selectedProject]);

  const selectedIndex = selectedProject
    ? navPool.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const handleOpenProject = useCallback((project: ProjectEntry) => {
    setSelectedProjectId(project.id);
  }, []);

  const handlePreviousProject = useCallback(() => {
    if (navPool.length < 2 || selectedIndex < 0) return;
    const prevIdx = (selectedIndex - 1 + navPool.length) % navPool.length;
    setSelectedProjectId(navPool[prevIdx].id);
  }, [navPool, selectedIndex]);

  const handleNextProject = useCallback(() => {
    if (navPool.length < 2 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % navPool.length;
    setSelectedProjectId(navPool[nextIdx].id);
  }, [navPool, selectedIndex]);

  const resetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div id="top" className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <Header
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        onOpenCommandSearch={() => setCommandOpen(true)}
      />

      <main className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Quiet Editorial Intro */}
        <section className="pt-10 pb-8 sm:pt-12 sm:pb-10">
          <h1 className="font-heading max-w-[18ch] text-[34px] leading-[1.1] font-semibold tracking-[-0.025em] text-[var(--text-primary)] [text-wrap:balance] sm:text-[42px]">
            Frontend Practice Library
          </h1>
          <p className="mt-3 max-w-[60ch] text-[14px] leading-[1.6] text-[var(--text-secondary)]">
            A curated interactive archive of 26 standalone HTML, CSS, and JavaScript builds by Rex
            Roshan. Open any card to test live responsive viewports and inspect the source code.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[var(--text-tertiary)] tabular-nums">
            <span>{PROJECTS.length} live demos</span>
            <span aria-hidden="true">·</span>
            <span>{TRACKS.length} progression tracks</span>
            <span aria-hidden="true">·</span>
            <span>{PROJECTS.filter((p) => p.featured).length} featured builds</span>
            <span aria-hidden="true">·</span>
            <span>{REPAIRED_PROJECTS.length} demos repaired</span>
          </div>
        </section>

        {/* Main Library Toolbar & Responsive Preview Grid */}
        <section id="library" aria-label="Project library" className="scroll-mt-20 pb-16">
          <LibraryToolbar
            filters={filterOptions}
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            themePreference={preference}
            onThemeChange={setPreference}
            searchInputRef={searchInputRef}
          />

          <div className="mt-4 mb-5 flex items-center justify-between text-[12px] text-[var(--text-tertiary)]">
            <span className="tabular-nums">
              Showing {filteredProjects.length} of {PROJECTS.length} projects
            </span>
            {(activeFilter !== 'all' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset filters
              </button>
            )}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-16 text-center">
              <p className="font-heading text-[16px] font-semibold text-[var(--text-primary)]">
                No matching projects
              </p>
              <p className="mt-1 max-w-[40ch] text-[13px] text-[var(--text-secondary)]">
                Try clearing your search terms or switching back to all 26 frontend builds.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex h-9 items-center rounded-full bg-[var(--brand-primary)] px-4 text-[12.5px] font-medium text-[var(--brand-contrast)] cursor-pointer transition-opacity hover:opacity-90"
              >
                Show all projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpen={handleOpenProject}
                />
              ))}
            </div>
          )}
        </section>

        {/* Progression Tracks Section */}
        <section
          id="tracks"
          aria-labelledby="tracks-heading"
          className="scroll-mt-20 border-t border-[var(--border-subtle)] py-14"
        >
          <div className="mb-7 max-w-[54ch]">
            <h2
              id="tracks-heading"
              className="font-heading text-[22px] font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Learning Tracks
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              The repository progresses from static CSS layout foundations to interactive DOM
              widgets, state-driven logic utilities, and multi-section UI builds.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRACKS.map((track) => {
              const count = PROJECTS.filter((p) => p.track === track.id).length;
              const isSelected = activeFilter === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(track.id);
                    document
                      .getElementById('library')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`group flex flex-col justify-between rounded-[16px] border p-5 text-left cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface)] hover:border-[var(--border)]'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[12px] text-[var(--text-tertiary)] tabular-nums">
                        {track.number}
                      </span>
                      <span className="font-mono text-[11.5px] text-[var(--text-tertiary)] tabular-nums">
                        {count} builds
                      </span>
                    </div>
                    <h3 className="mt-3 font-heading text-[15px] font-semibold text-[var(--text-primary)]">
                      {track.label}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                      {track.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]">
                    Browse track
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Demo Repairs Section */}
        <section
          id="repairs"
          aria-labelledby="repairs-heading"
          className="scroll-mt-20 border-t border-[var(--border-subtle)] py-14"
        >
          <div className="mb-7 max-w-[56ch]">
            <h2
              id="repairs-heading"
              className="font-heading text-[22px] font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Demo Repairs Applied
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              Targeted fixes made to preserve original layouts while eliminating broken Linux paths,
              expired countdown timestamps, defunct image URLs, and markup typos.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {REPAIRED_PROJECTS.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => handleOpenProject(project)}
                className="flex items-start justify-between gap-4 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3.5 text-left cursor-pointer transition-colors duration-150 hover:border-[var(--border)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span className="font-heading text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {project.title}
                    </span>
                    <span className="text-[11.5px] text-[var(--text-tertiary)]">
                      · {project.trackLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                    {project.repairsApplied}
                  </p>
                </div>
                <ArrowUpRight
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-tertiary)]"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </section>
        {/* Architecture & FAQ Reference (AEO / Answer-Engine Ready) */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="scroll-mt-20 border-t border-[var(--border-subtle)] py-14"
        >
          <div className="mb-7 max-w-[56ch]">
            <h2
              id="faq-heading"
              className="font-heading text-[22px] font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Architecture &amp; Reference
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              Concise answers covering the 26-project stack, client-side persistence, accessibility
              checks, and static GitHub Pages deployment.
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {LIBRARY_FAQ.map((item) => (
              <div
                key={item.question}
                className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5"
              >
                <dt className="font-heading text-[14px] font-semibold text-[var(--text-primary)]">
                  {item.question}
                </dt>
                <dd className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      {/* Quiet Monochrome Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-8">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-3 px-4 text-[12px] text-[var(--text-tertiary)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="m-0">
            Frontend Practice Collection · Built by Rex Roshan · {PROJECTS.length} interactive demos
          </p>
          <nav aria-label="Reference links" className="flex flex-wrap items-center gap-4">
            <a
              href={resolvePublicUrl('llms.txt')}
              className="font-mono text-[11.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
            >
              llms.txt
            </a>
            <a
              href={resolvePublicUrl('sitemap.xml')}
              className="font-mono text-[11.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
            >
              sitemap.xml
            </a>
            <a
              href="https://github.com/rexroshan002"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
            >
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>
        </div>
      </footer>

      {/* Live Interactive Workbench Overlay */}
      {selectedProject && (
        <ProjectWorkbench
          project={selectedProject}
          currentPosition={selectedIndex + 1}
          totalCount={navPool.length}
          onClose={() => setSelectedProjectId(null)}
          onPrevious={handlePreviousProject}
          onNext={handleNextProject}
          onNotify={showToast}
        />
      )}

      {/* Command Search Quick Launcher */}
      <CommandSearchModal
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onSelectProject={handleOpenProject}
      />

      {/* Rising Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast fixed right-5 bottom-5 z-[60] rounded-[12px] border border-[var(--border)] bg-[var(--brand-primary)] px-4 py-2.5 text-[12.5px] font-medium text-[var(--brand-contrast)] shadow-[var(--shadow-overlay)]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
