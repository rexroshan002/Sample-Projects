import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  CircleAlert,
  Copy,
  FileText,
  Layers,
  Palette,
  Sparkles,
  Type,
} from 'lucide-react';
import type { ProjectEntry } from '../data/projects';
import type { ProjectDesignRules } from '../types/designRules';
import { resolvePublicUrl } from '../utils/paths';

interface DesignRulesPanelProps {
  project: ProjectEntry;
  onNotify: (message: string) => void;
}

function getProjectDir(project: ProjectEntry): string {
  const firstPath = project.sourceFiles[0]?.path || '';
  const segments = firstPath.split('/');
  if (segments.length >= 2) {
    return `${segments[0]}/${segments[1]}`;
  }
  return '';
}

export function DesignRulesPanel({ project, onNotify }: DesignRulesPanelProps) {
  const [rules, setRules] = useState<ProjectDesignRules | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showMarkdown, setShowMarkdown] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const dir = getProjectDir(project);

    if (!dir) {
      setError('Unable to determine project directory.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setShowMarkdown(false);

    const params = new URLSearchParams({
      dir,
      title: project.title,
    });

    (async () => {
      try {
        let data: ProjectDesignRules | null = null;
        try {
          const apiRes = await fetch(`/api/design-rules?${params.toString()}`);
          const contentType = apiRes.headers.get('content-type') || '';
          if (apiRes.ok && contentType.includes('application/json')) {
            data = (await apiRes.json()) as ProjectDesignRules;
          }
        } catch {
          // Fall through to pre-generated static JSON for GitHub Pages
        }

        if (!data) {
          const staticRes = await fetch(
            resolvePublicUrl(`static-api/design-rules/${project.id}.json`)
          );
          if (!staticRes.ok) {
            throw new Error('Could not extract design rules for this project.');
          }
          data = (await staticRes.json()) as ProjectDesignRules;
        }

        if (!cancelled) {
          setRules(data);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not extract design rules.');
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [project]);

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`Copied ${label}`);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    } catch {
      onNotify('Copy failed — browser blocked clipboard access');
    }
  };

  if (loading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-[var(--background)] p-8 text-[var(--text-secondary)]">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
        <span className="text-[13px]">Extracting design rules from project source…</span>
      </div>
    );
  }

  if (error || !rules) {
    return (
      <div className="flex h-full items-center justify-center bg-[var(--background)] p-8">
        <p className="text-[13px] text-[var(--text-secondary)]">
          {error || 'No design rules extracted.'}
        </p>
      </div>
    );
  }

  const passedChecks = rules.craftChecks.filter((c) => c.passed).length;

  return (
    <div className="h-full overflow-y-auto bg-[var(--background)]">
      {/* Top Extraction Header Bar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="font-semibold text-[var(--text-primary)]">{rules.archetype}</span>
            <span className="text-[var(--text-tertiary)]" aria-hidden="true">·</span>
            <span className="text-[var(--text-secondary)]">{rules.themeMode} Theme</span>
            <span className="text-[var(--text-tertiary)]" aria-hidden="true">·</span>
            <span className="font-mono text-[12px] text-[var(--text-tertiary)] tabular-nums">
              {rules.stats.tokenCount} tokens · {rules.colors.length} swatches · {rules.stats.totalLines} lines
            </span>
          </div>
          <p className="mt-0.5 font-mono text-[11.5px] text-[var(--text-tertiary)]">
            Observed directly from {rules.projectDir}/
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMarkdown((prev) => !prev)}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors duration-150 hover:bg-[var(--surface-subtle)]"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
            <span>{showMarkdown ? 'Visual Spec' : 'Markdown (.md)'}</span>
          </button>

          <button
            type="button"
            onClick={() => copyText('markdown', rules.markdown, `${project.title} design rules (.md)`)}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-[var(--brand-primary)] px-3 text-[12px] font-medium text-[var(--brand-ink-inverse)] cursor-pointer transition-opacity duration-150 hover:opacity-90"
          >
            {copiedKey === 'markdown' ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copiedKey === 'markdown' ? 'Copied Spec' : 'Copy Design Rules (.md)'}</span>
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="mx-auto max-w-[1040px] space-y-6 p-5 sm:p-6">
        {showMarkdown ? (
          <section className="overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-2.5">
              <span className="font-mono text-[12px] text-[var(--text-secondary)]">
                {project.id}-design-rules.md
              </span>
              <span className="font-mono text-[11px] text-[var(--text-tertiary)] tabular-nums">
                {rules.markdown.split('\n').length} lines
              </span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.65] text-[var(--text-primary)] whitespace-pre-wrap">
              {rules.markdown}
            </pre>
          </section>
        ) : (
          <>
            {/* 1. Color Palette Swatches */}
            <section className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                  <h3 className="font-heading text-[14px] font-semibold text-[var(--text-primary)]">
                    Color System
                  </h3>
                </div>
                <span className="font-mono text-[11.5px] text-[var(--text-tertiary)] tabular-nums">
                  {rules.colors.length} observed hex values · click swatch to copy
                </span>
              </div>

              {rules.colors.length > 0 ? (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {rules.colors.map((swatch) => {
                    const isCopied = copiedKey === `color-${swatch.hex}`;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => copyText(`color-${swatch.hex}`, swatch.hex, swatch.hex)}
                        className="group flex flex-col overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface)] text-left cursor-pointer transition-colors duration-150 hover:border-[var(--border)]"
                      >
                        <div
                          style={{ backgroundColor: swatch.hex, color: swatch.contrastInk }}
                          className="flex h-14 w-full items-end justify-between p-2"
                        >
                          <span className="font-mono text-[11px] font-medium">
                            {isCopied ? 'Copied' : swatch.hex}
                          </span>
                          <span className="font-mono text-[10px] opacity-80 tabular-nums">
                            {swatch.count}×
                          </span>
                        </div>
                        <div className="px-2.5 py-2">
                          <p className="truncate text-[11.5px] text-[var(--text-secondary)]">
                            {swatch.role}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[13px] text-[var(--text-tertiary)]">
                  No static hex palette declarations detected in custom stylesheets.
                </p>
              )}
            </section>

            {/* 2. CSS Custom Properties Table */}
            <section className="overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)]">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                  <h3 className="font-heading text-[14px] font-semibold text-[var(--text-primary)]">
                    CSS Custom Properties (:root Tokens)
                  </h3>
                </div>
                <span className="font-mono text-[11.5px] text-[var(--text-tertiary)] tabular-nums">
                  {rules.tokens.length} declared
                </span>
              </div>

              {rules.tokens.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                        <th className="px-5 py-2.5 font-medium">Token</th>
                        <th className="px-4 py-2.5 font-medium">Observed Value</th>
                        <th className="px-4 py-2.5 font-medium">Group</th>
                        <th className="px-5 py-2.5 text-right font-medium">Copy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {rules.tokens.slice(0, 30).map((tok) => {
                        const key = `tok-${tok.name}`;
                        const isCopied = copiedKey === key;
                        return (
                          <tr
                            key={tok.name}
                            className="transition-colors duration-100 hover:bg-[var(--surface-subtle)]"
                          >
                            <td className="px-5 py-2.5 font-mono text-[var(--text-primary)] whitespace-nowrap">
                              {tok.name}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-[var(--text-secondary)]">
                              <span className="inline-flex items-center gap-2">
                                {tok.isColor && (
                                  <span
                                    style={{ backgroundColor: tok.value }}
                                    className="inline-block h-3.5 w-3.5 shrink-0 rounded-[3px] border border-[var(--border)]"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="break-all">{tok.value}</span>
                              </span>
                            </td>
                            <td className="px-4 py-2.5 capitalize text-[var(--text-tertiary)] whitespace-nowrap">
                              {tok.category}
                            </td>
                            <td className="px-5 py-2.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => copyText(key, `var(${tok.name})`, `var(${tok.name})`)}
                                className="font-mono text-[11.5px] text-[var(--accent)] cursor-pointer hover:underline"
                              >
                                {isCopied ? 'Copied' : 'var()'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="px-5 py-4 text-[13px] text-[var(--text-secondary)]">
                  This project styles directly with utility/class selectors rather than CSS custom properties.
                </div>
              )}
            </section>

            {/* 3. Typography + Layout & Motion Two-Column Spec */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Typography */}
              <section className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
                <div className="mb-3.5 flex items-center gap-2">
                  <Type className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                  <h3 className="font-heading text-[14px] font-semibold text-[var(--text-primary)]">
                    Typography &amp; Scale
                  </h3>
                </div>

                <dl className="space-y-3 text-[12.5px]">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                      Imported Typefaces
                    </dt>
                    <dd className="mt-1 text-[var(--text-primary)]">
                      {rules.typography.googleFonts.length > 0
                        ? rules.typography.googleFonts.join(' · ')
                        : 'System UI stack'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                      Declared Font Stacks
                    </dt>
                    <dd className="mt-1 space-y-1 font-mono text-[12px] text-[var(--text-secondary)]">
                      {rules.typography.fontFamilies.length > 0 ? (
                        rules.typography.fontFamilies.map((f) => (
                          <div key={f} className="truncate">
                            {f}
                          </div>
                        ))
                      ) : (
                        <div>Default browser stack</div>
                      )}
                    </dd>
                  </div>

                  {rules.typography.fluidScales.length > 0 && (
                    <div>
                      <dt className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                        Fluid Clamp Rules
                      </dt>
                      <dd className="mt-1 space-y-1 font-mono text-[11.5px] text-[var(--text-secondary)]">
                        {rules.typography.fluidScales.map((s) => (
                          <div key={s}>{s}</div>
                        ))}
                      </dd>
                    </div>
                  )}

                  {rules.typography.sizeSamples.length > 0 && (
                    <div>
                      <dt className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                        Observed Type Sizes
                      </dt>
                      <dd className="mt-1 font-mono text-[11.5px] text-[var(--text-secondary)] tabular-nums">
                        {rules.typography.sizeSamples.slice(0, 8).join(' · ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>

              {/* Layout, Breakpoints & Motion */}
              <section className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
                <div className="mb-3.5 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                  <h3 className="font-heading text-[14px] font-semibold text-[var(--text-primary)]">
                    Layout, Breakpoints &amp; Motion
                  </h3>
                </div>

                <dl className="space-y-3 text-[12.5px]">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                      Layout Architecture
                    </dt>
                    <dd className="mt-1 text-[var(--text-primary)]">
                      {rules.layout.patterns.length > 0
                        ? rules.layout.patterns.join(' · ')
                        : 'Standard document flow'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                      Media Breakpoints
                    </dt>
                    <dd className="mt-1 font-mono text-[11.5px] text-[var(--text-secondary)] tabular-nums">
                      {rules.layout.breakpoints.length > 0
                        ? rules.layout.breakpoints.join(' · ')
                        : 'Intrinsic responsive sizing'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                      Motion &amp; Keyframes
                    </dt>
                    <dd className="mt-1 font-mono text-[11.5px] text-[var(--text-secondary)]">
                      {rules.motion.keyframes.length > 0
                        ? rules.motion.keyframes.map((k) => `@keyframes ${k}`).join(' · ')
                        : 'Transition-driven state changes'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                      Visual Effects &amp; Timing
                    </dt>
                    <dd className="mt-1 text-[var(--text-secondary)]">
                      {[...rules.motion.effects, ...rules.motion.easings.slice(0, 2)].join(' · ') ||
                        'Clean flat chrome'}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            {/* 4. Interactive UX & Live Craft Audit */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Interactive Behaviors */}
              <section className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
                <h3 className="mb-3 font-heading text-[14px] font-semibold text-[var(--text-primary)]">
                  Detected UX &amp; Interactive Behaviors
                </h3>
                {rules.interactions.length > 0 ? (
                  <ul className="space-y-2 text-[13px] text-[var(--text-secondary)]">
                    {rules.interactions.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] text-[var(--text-tertiary)]">
                    Pure editorial / CSS-led experience.
                  </p>
                )}

                <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 font-mono text-[11.5px] text-[var(--text-tertiary)] tabular-nums">
                  {rules.stats.htmlFiles} HTML · {rules.stats.cssFiles} CSS · {rules.stats.jsFiles} JS ·{' '}
                  {rules.stats.assetFiles} local assets
                </div>
              </section>

              {/* Live Craft Audit */}
              <section className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-heading text-[14px] font-semibold text-[var(--text-primary)]">
                    Live Craft &amp; Standards Audit
                  </h3>
                  <span className="font-mono text-[11.5px] text-[var(--text-tertiary)] tabular-nums">
                    {passedChecks} / {rules.craftChecks.length} passed
                  </span>
                </div>

                <ul className="space-y-2.5 text-[12.5px]">
                  {rules.craftChecks.map((check) => (
                    <li key={check.label} className="flex items-start gap-2.5">
                      {check.passed ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <CircleAlert
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-tertiary)]"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <span className="font-medium text-[var(--text-primary)]">{check.label}</span>
                        <span className="text-[var(--text-tertiary)]"> — {check.detail}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
