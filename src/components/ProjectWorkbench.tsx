import { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code2,
  Columns2,
  Eye,
  Monitor,
  RotateCw,
  Smartphone,
  Tablet,
  Wrench,
  X,
} from 'lucide-react';
import type { ProjectEntry } from '../data/projects';
import { DesignRulesPanel } from './DesignRulesPanel';
import { SourceCodePanel } from './SourceCodePanel';
import { resolvePublicUrl } from '../utils/paths';

type ViewMode = 'preview' | 'split' | 'code' | 'rules';
type ViewportMode = 'desktop' | 'tablet' | 'mobile';

interface ProjectWorkbenchProps {
  project: ProjectEntry;
  currentPosition: number;
  totalCount: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onNotify: (message: string) => void;
}

const VIEWPORT_SPECS: Record<
  ViewportMode,
  { label: string; width: string; readout: string; icon: typeof Monitor }
> = {
  desktop: { label: 'Desktop viewport', width: '100%', readout: '100%', icon: Monitor },
  tablet: { label: 'Tablet viewport', width: '768px', readout: '768px', icon: Tablet },
  mobile: { label: 'Mobile viewport', width: '390px', readout: '390px', icon: Smartphone },
};

export function ProjectWorkbench({
  project,
  currentPosition,
  totalCount,
  onClose,
  onPrevious,
  onNext,
  onNotify,
}: ProjectWorkbenchProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // Reset iframe loading state on project change
  useEffect(() => {
    setIframeLoaded(false);
    setIframeKey((k) => k + 1);
  }, [project.id]);

  // Lock background body scroll and bind keyboard shortcuts
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' && totalCount > 1) {
        if ((e.target as HTMLElement)?.tagName !== 'INPUT') {
          e.preventDefault();
          onPrevious();
        }
      } else if (e.key === 'ArrowRight' && totalCount > 1) {
        if ((e.target as HTMLElement)?.tagName !== 'INPUT') {
          e.preventDefault();
          onNext();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, onPrevious, onNext, totalCount]);

  const handleReload = () => {
    setIframeLoaded(false);
    setIframeKey((k) => k + 1);
    onNotify(`Reloaded ${project.title}`);
  };

  const showPreview = viewMode === 'preview' || viewMode === 'split';
  const showCode = viewMode === 'code' || viewMode === 'split';
  const showRules = viewMode === 'rules';
  const currentViewport = VIEWPORT_SPECS[viewport];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="workbench-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 lg:p-6"
    >
      {/* Separate fading backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="animate-backdrop fixed inset-0 bg-black/55 backdrop-blur-[3px]"
      />

      {/* Workbench Shell */}
      <div className="animate-workbench relative z-10 flex h-full w-full max-w-[1440px] flex-col overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-overlay)]">
        {/* Top Workbench Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3">
          {/* Left: Title & Quiet Metadata */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <h2
                id="workbench-title"
                className="font-heading text-[16px] font-semibold tracking-tight text-[var(--text-primary)] truncate"
              >
                {project.title}
              </h2>
              {project.featured && (
                <span className="shrink-0 text-[11.5px] font-medium text-[var(--accent)]">
                  Featured
                </span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] text-[var(--text-tertiary)]">
              <span className="font-mono tabular-nums">
                {String(currentPosition).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.trackLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{project.sourceFiles.length} source files</span>
            </div>
          </div>

          {/* Center: Mode Switcher + Viewport Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Preview / Split / Code segmented switch */}
            <div
              role="tablist"
              aria-label="Workbench layout mode"
              className="inline-flex items-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'preview'}
                onClick={() => setViewMode('preview')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  viewMode === 'preview'
                    ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'split'}
                onClick={() => setViewMode('split')}
                className={`hidden lg:inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  viewMode === 'split'
                    ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Split</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'code'}
                onClick={() => setViewMode('code')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  viewMode === 'code'
                    ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Code</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'rules'}
                onClick={() => setViewMode('rules')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  viewMode === 'rules'
                    ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Design Rules</span>
              </button>
            </div>

            {/* Viewport Switcher (Desktop / Tablet / Mobile) */}
            {showPreview && (
              <div
                role="group"
                aria-label="Preview viewport width"
                className="inline-flex items-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5"
              >
                {(Object.keys(VIEWPORT_SPECS) as ViewportMode[]).map((mode) => {
                  const spec = VIEWPORT_SPECS[mode];
                  const Icon = spec.icon;
                  const active = viewport === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setViewport(mode)}
                      aria-label={spec.label}
                      aria-pressed={active}
                      title={`${spec.label} (${spec.readout})`}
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
                <span className="hidden sm:inline-block px-2 font-mono text-[11px] text-[var(--text-tertiary)] tabular-nums">
                  {currentViewport.readout}
                </span>
              </div>
            )}
          </div>

          {/* Right: Reload, Prev/Next, Close */}
          <div className="flex items-center gap-1.5 shrink-0">
            {showPreview && (
              <button
                type="button"
                onClick={handleReload}
                aria-label="Reload live demo"
                title="Reload demo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] cursor-pointer transition-colors duration-150 hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            {totalCount > 1 && (
              <div className="inline-flex items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)]">
                <button
                  type="button"
                  onClick={onPrevious}
                  aria-label="Previous project"
                  title="Previous project (←)"
                  className="inline-flex h-9 w-8 items-center justify-center text-[var(--text-secondary)] cursor-pointer transition-colors duration-150 hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next project"
                  title="Next project (→)"
                  className="inline-flex h-9 w-8 items-center justify-center text-[var(--text-secondary)] cursor-pointer transition-colors duration-150 hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview workbench"
              title="Close (Esc)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] cursor-pointer transition-colors duration-150 hover:bg-[var(--surface-subtle)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Optional concise repair banner when fixes were applied to this demo */}
        {project.repairsApplied && (
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] bg-[var(--accent-soft)] px-4 py-2 text-[12px] text-[var(--text-primary)]">
            <Wrench className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span className="truncate">
              <strong className="font-medium">Demo repaired:</strong> {project.repairsApplied}
            </span>
          </div>
        )}

        {/* Main Workbench Content Area */}
        <div
          className={`grid min-h-0 flex-1 ${
            viewMode === 'split' ? 'lg:grid-cols-[minmax(0,1fr)_480px]' : 'grid-cols-1'
          }`}
        >
          {/* Live Interactive Preview Stage */}
          {showPreview && (
            <div
              className={`relative flex min-h-0 flex-col items-center justify-center overflow-auto bg-[var(--surface-stage)] ${
                viewport === 'desktop' ? 'p-0' : 'p-4 sm:p-6'
              }`}
            >
              <div
                style={{ width: currentViewport.width }}
                className={`viewport-frame-transition relative flex h-full max-w-full flex-col overflow-hidden bg-white ${
                  viewport === 'desktop'
                    ? ''
                    : 'rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-soft)]'
                }`}
              >
                {!iframeLoaded && (
                  <div
                    aria-label="Loading interactive preview"
                    className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--surface-stage)]"
                  >
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
                    <span className="text-[12px] text-[var(--text-secondary)]">
                      Loading live demo…
                    </span>
                  </div>
                )}

                <iframe
                  key={`${project.id}-${iframeKey}`}
                  src={resolvePublicUrl(project.entryPath)}
                  title={`${project.title} live interactive preview`}
                  onLoad={() => setIframeLoaded(true)}
                  className="h-full w-full border-0 bg-white"
                />
              </div>
            </div>
          )}

          {/* Built-in Source Code Viewer */}
          {showCode && (
            <div
              className={`min-h-0 ${
                viewMode === 'split'
                  ? 'border-t border-[var(--border-subtle)] lg:border-t-0 lg:border-l'
                  : ''
              }`}
            >
              <SourceCodePanel project={project} onNotify={onNotify} />
            </div>
          )}

          {/* Live Extracted Design Rules Panel */}
          {showRules && (
            <div className="min-h-0">
              <DesignRulesPanel project={project} onNotify={onNotify} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
