import { ArrowUpRight } from 'lucide-react';
import type { ProjectEntry } from '../data/projects';
import { StagePreview } from './StagePreview';

interface ProjectCardProps {
  project: ProjectEntry;
  onOpen: (project: ProjectEntry) => void;
}

export function ProjectCard({ project, onOpen }: ProjectCardProps) {
  return (
    <article
      className="group flex flex-col overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface)] transition-colors duration-200 hover:border-[var(--border)] focus-within:border-[var(--accent)]"
    >
      <button
        type="button"
        onClick={() => onOpen(project)}
        className="flex h-full w-full flex-col p-2 text-left cursor-pointer focus-visible:outline-none"
        aria-label={`Open live preview and source code for ${project.title}`}
      >
        {/* Preview Stage (nested radius: 16px - 6px = 10px) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-stage)]">
          <StagePreview project={project} />

          {/* Subtle hover-only preview affordance */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-[8px] border border-black/10 bg-[var(--surface)]/92 px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] opacity-0 shadow-[var(--shadow-soft)] backdrop-blur-sm transition-all duration-150 group-hover:opacity-100 dark:border-white/10"
          >
            Live preview
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>

        {/* Card Copy & Quiet Unboxed Metadata */}
        <div className="flex flex-1 flex-col px-2 pt-3.5 pb-2">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-heading text-[15px] font-semibold leading-snug tracking-tight text-[var(--text-primary)] truncate">
              {project.title}
            </h3>
            {project.featured && (
              <span className="shrink-0 text-[11px] font-medium text-[var(--accent)]">
                Featured
              </span>
            )}
          </div>

          <p className="mt-1 truncate text-[13px] leading-relaxed text-[var(--text-secondary)]">
            {project.summary}
          </p>

          <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-2.5">
            <div className="min-w-0 truncate text-[11.5px] text-[var(--text-tertiary)]">
              <span>{project.trackLabel}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{project.tags[0]}</span>
              {project.tags[1] && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{project.tags[1]}</span>
                </>
              )}
            </div>

            <span className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-medium text-[var(--accent)] transition-opacity duration-150 group-hover:opacity-80">
              Inspect
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
