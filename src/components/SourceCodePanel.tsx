import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileCode2, RotateCw } from 'lucide-react';
import type { ProjectEntry, SourceFileSpec } from '../data/projects';
import { tokenizeLine, type TokenType } from '../utils/highlight';
import { resolvePublicUrl } from '../utils/paths';

interface SourcePayload {
  file: string;
  language: 'html' | 'css' | 'javascript';
  content: string;
  sizeBytes: number;
  lineCount: number;
}

interface SourceCodePanelProps {
  project: ProjectEntry;
  onNotify: (message: string) => void;
}

const TOKEN_COLOR: Record<TokenType, string> = {
  plain: 'var(--code-plain)',
  keyword: 'var(--code-keyword)',
  string: 'var(--code-string)',
  comment: 'var(--code-comment)',
  number: 'var(--code-number)',
  tag: 'var(--code-tag)',
  attr: 'var(--code-attr)',
};

const sourceCache = new Map<string, SourcePayload>();

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function SourceCodePanel({ project, onNotify }: SourceCodePanelProps) {
  const [activeFile, setActiveFile] = useState<SourceFileSpec>(project.sourceFiles[0]);
  const [payload, setPayload] = useState<SourcePayload | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Sync active file whenever selected project changes
  useEffect(() => {
    setActiveFile(project.sourceFiles[0]);
    setCopied(false);
  }, [project]);

  const fetchSource = useCallback(async (fileSpec: SourceFileSpec, bypassCache = false) => {
    if (!bypassCache && sourceCache.has(fileSpec.path)) {
      setPayload(sourceCache.get(fileSpec.path) ?? null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let data: SourcePayload | null = null;
      try {
        const apiResponse = await fetch(`/api/source?file=${encodeURIComponent(fileSpec.path)}`);
        const contentType = apiResponse.headers.get('content-type') || '';
        if (apiResponse.ok && contentType.includes('application/json')) {
          data = (await apiResponse.json()) as SourcePayload;
        }
      } catch {
        // Fall through to static demo fetch (GitHub Pages / static hosting)
      }

      if (!data) {
        const staticUrl = resolvePublicUrl(`demos/${fileSpec.path}`);
        const rawResponse = await fetch(staticUrl);
        if (!rawResponse.ok) {
          throw new Error('Could not load source file.');
        }
        const content = await rawResponse.text();
        data = {
          file: fileSpec.path,
          language: fileSpec.language,
          content,
          sizeBytes: new TextEncoder().encode(content).length,
          lineCount: content.split(/\r?\n/).length,
        };
      }

      sourceCache.set(fileSpec.path, data);
      setPayload(data);
    } catch (err) {
      setPayload(null);
      setError(err instanceof Error ? err.message : 'Unable to fetch source code.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSource(activeFile);
  }, [activeFile, fetchSource]);

  const lines = useMemo(() => {
    if (!payload) return [];
    return payload.content.split(/\r?\n/);
  }, [payload]);

  const handleCopy = async () => {
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload.content);
      setCopied(true);
      onNotify(`Copied ${activeFile.label} to clipboard`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Clipboard access blocked in this frame');
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--code-bg)]">
      {/* File Tabs Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2">
        <div
          role="tablist"
          aria-label="Project source files"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto"
        >
          {project.sourceFiles.map((file) => {
            const isSelected = file.path === activeFile.path;
            return (
              <button
                key={file.path}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveFile(file)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 font-mono text-[12px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[var(--surface-subtle)] font-medium text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                <span>{file.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {payload && (
            <span className="hidden sm:inline font-mono text-[11px] text-[var(--text-tertiary)] tabular-nums">
              {payload.lineCount} lines · {formatBytes(payload.sizeBytes)}
            </span>
          )}
          <button
            type="button"
            onClick={handleCopy}
            disabled={!payload || loading}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[var(--surface-subtle)] disabled:opacity-45"
            aria-label={`Copy ${activeFile.label}`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Viewport */}
      <div className="relative flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-[1.6]">
        {loading && (
          <div className="space-y-2.5 py-2" aria-label="Loading source code">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                style={{ width: `${42 + ((i * 19) % 48)}%` }}
                className="h-3.5 animate-pulse rounded bg-[var(--surface-subtle)]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="font-sans text-[13px] text-[var(--text-secondary)]">{error}</p>
            <button
              type="button"
              onClick={() => void fetchSource(activeFile, true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 font-sans text-[12.5px] font-medium text-[var(--text-primary)] cursor-pointer hover:bg-[var(--surface-subtle)]"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!loading && !error && payload && (
          <pre
            key={payload.file}
            className="animate-crossfade m-0 min-w-max select-text"
          >
            <code>
              {lines.map((line, idx) => {
                const tokens = tokenizeLine(line, payload.language);
                return (
                  <div key={idx} className="flex hover:bg-[var(--surface-subtle)]/60">
                    <span
                      aria-hidden="true"
                      className="mr-4 inline-block w-9 shrink-0 select-none text-right text-[11.5px] text-[var(--code-gutter)] tabular-nums"
                    >
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre">
                      {tokens.map((tok, tIdx) => (
                        <span key={tIdx} style={{ color: TOKEN_COLOR[tok.type] }}>
                          {tok.value}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </code>
          </pre>
        )}
      </div>
    </div>
  );
}
