import { useEffect, useState } from 'react';
import { Flag, Layers, ShoppingBag } from 'lucide-react';
import type { ProjectEntry } from '../data/projects';
import { resolvePublicUrl } from '../utils/paths';

interface StagePreviewProps {
  project: ProjectEntry;
}

function LiveCountdownStage({ image }: { image?: string }) {
  const [tick, setTick] = useState(() => ({ d: 29, h: 23, m: 59, s: 59 }));

  useEffect(() => {
    const target = Date.now() + 30 * 24 * 60 * 60 * 1000;
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      setTick({
        d: Math.floor(diff / (1000 * 60 * 60 * 24)),
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / (1000 * 60)) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#10141b]">
      {image && (
        <img
          src={image}
          alt="Event countdown backdrop"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-45 transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30" />
      <div className="relative z-10 flex flex-col items-center gap-2.5 px-4 text-center">
        <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-white/75">
          Coming Soon
        </span>
        <div className="grid grid-cols-4 gap-2 font-mono tabular-nums">
          {[
            { value: tick.d, label: 'Days' },
            { value: tick.h, label: 'Hrs' },
            { value: tick.m, label: 'Min' },
            { value: tick.s, label: 'Sec' },
          ].map((unit) => (
            <div
              key={unit.label}
              className="flex w-12 flex-col items-center rounded-[8px] border border-white/15 bg-black/55 px-1.5 py-2 backdrop-blur-sm"
            >
              <span className="text-[15px] font-semibold leading-none text-white">
                {String(unit.value).padStart(2, '0')}
              </span>
              <span className="mt-1 text-[9px] text-white/65">{unit.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MinesweeperStage() {
  const cells: Array<{ kind: 'open' | 'closed' | 'flag'; num?: number }> = [
    { kind: 'open' }, { kind: 'open', num: 1 }, { kind: 'flag' }, { kind: 'closed' }, { kind: 'closed' }, { kind: 'closed' },
    { kind: 'open' }, { kind: 'open', num: 1 }, { kind: 'open', num: 2 }, { kind: 'open', num: 1 }, { kind: 'closed' }, { kind: 'closed' },
    { kind: 'open', num: 1 }, { kind: 'open', num: 1 }, { kind: 'open', num: 1 }, { kind: 'open' }, { kind: 'open', num: 1 }, { kind: 'flag' },
    { kind: 'closed' }, { kind: 'flag' }, { kind: 'open', num: 1 }, { kind: 'open' }, { kind: 'open', num: 1 }, { kind: 'open', num: 1 },
  ];

  const numColors: Record<number, string> = {
    1: 'text-[#2563eb] dark:text-[#7aa7ff]',
    2: 'text-[#15803d] dark:text-[#4ade80]',
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-[var(--surface-stage)] p-4">
      <div className="w-[212px] rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-[var(--shadow-soft)] transition-transform duration-200 group-hover:scale-[1.02]">
        <div className="mb-2 flex items-center justify-between text-[10px] font-mono tabular-nums text-[var(--text-secondary)]">
          <span>MINESWEEPER</span>
          <span>FLAGS: 17</span>
        </div>
        <div className="grid grid-cols-6 gap-1">
          {cells.map((cell, idx) => (
            <div
              key={idx}
              className={`flex h-6 w-6 items-center justify-center rounded-[4px] font-mono text-[11px] font-semibold ${
                cell.kind === 'open'
                  ? 'bg-[var(--surface-subtle)] border border-[var(--border-subtle)]'
                  : 'bg-[var(--background)] border border-[var(--border)]'
              }`}
            >
              {cell.kind === 'flag' ? (
                <Flag className="h-3 w-3 text-[#dc2626] dark:text-[#f87171]" aria-hidden="true" />
              ) : cell.num ? (
                <span className={numColors[cell.num]}>{cell.num}</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BooklistStage() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0f172a] p-4">
      <div className="w-full max-w-[238px] rounded-[10px] border border-white/15 bg-white/[0.07] p-3 text-white backdrop-blur-md transition-transform duration-200 group-hover:scale-[1.02]">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="font-heading text-[12px] font-semibold tracking-tight">
            MyFrost Pages
          </span>
          <span className="font-mono text-[10px] text-sky-300 tabular-nums">localStorage</span>
        </div>
        <div className="space-y-1.5">
          <div className="h-5 rounded-[5px] border border-white/15 bg-white/10 px-2 text-[10px] leading-5 text-white/60">
            Book Title
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div className="h-5 rounded-[5px] border border-white/15 bg-white/10 px-2 text-[10px] leading-5 text-white/60">
              Author
            </div>
            <div className="h-5 rounded-[5px] bg-sky-500/80 text-center text-[10px] font-medium leading-5 text-white">
              Add Book
            </div>
          </div>
        </div>
        <div className="mt-2.5 divide-y divide-white/10 border-t border-white/10 pt-1.5 text-[10px] text-white/80">
          <div className="flex justify-between py-1">
            <span>Clean Code</span>
            <span className="font-mono text-white/50">978-013</span>
          </div>
          <div className="flex justify-between py-1">
            <span>You Don&apos;t Know JS</span>
            <span className="font-mono text-white/50">978-149</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AppleStoreStage() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#121318] p-4">
      <div className="w-full max-w-[236px] rounded-[10px] border border-white/12 bg-[#1c1d24] p-3 text-white transition-transform duration-200 group-hover:scale-[1.02]">
        <div className="mb-2.5 flex items-center justify-between text-[11px]">
          <span className="font-heading font-semibold tracking-tight">Rex Store</span>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-white/75 tabular-nums">
            <ShoppingBag className="h-3 w-3" aria-hidden="true" /> 2
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { name: 'AirPods', price: '₹24.9k' },
            { name: 'MacBook', price: '₹199k' },
            { name: 'iPhone', price: '₹106k' },
          ].map((item) => (
            <div
              key={item.name}
              className="rounded-[6px] border border-white/10 bg-white/[0.04] p-2 text-center"
            >
              <div className="mx-auto mb-1.5 h-6 w-6 rounded-full bg-white/10" />
              <div className="text-[10px] font-medium text-white/90">{item.name}</div>
              <div className="mt-0.5 font-mono text-[9px] text-white/55 tabular-nums">
                {item.price}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CarouselStage() {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden bg-[#142033] px-4">
      <div className="relative flex items-center justify-center">
        <div className="h-24 w-16 -rotate-6 -mr-3 rounded-[8px] border border-white/15 bg-gradient-to-b from-amber-700/80 to-stone-900 p-2 opacity-75 transition-transform duration-250 group-hover:-translate-x-2 group-hover:-rotate-10">
          <span className="text-[8px] font-medium text-white/80">Lanzarote</span>
        </div>
        <div className="relative z-10 flex h-28 w-24 flex-col justify-end rounded-[10px] border border-white/25 bg-gradient-to-b from-sky-500/80 to-slate-900 p-2.5 shadow-lg transition-transform duration-250 group-hover:scale-[1.04]">
          <span className="text-[8px] uppercase tracking-wider text-sky-200">Subtropical</span>
          <span className="font-heading text-[11px] font-semibold text-white">Maui, Hawaii</span>
        </div>
        <div className="h-24 w-16 rotate-6 -ml-3 rounded-[8px] border border-white/15 bg-gradient-to-b from-emerald-700/80 to-slate-900 p-2 opacity-75 transition-transform duration-250 group-hover:translate-x-2 group-hover:rotate-10">
          <span className="text-[8px] font-medium text-white/80">Paris</span>
        </div>
      </div>
    </div>
  );
}

function ShoeStudioStage({ image }: { image?: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--surface-stage)]">
      <div className="h-28 w-28 rounded-full bg-emerald-500/15 dark:bg-emerald-400/15 transition-transform duration-300 group-hover:scale-110" />
      {image && (
        <img
          src={image}
          alt="3D sneaker product preview"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute h-28 w-auto -rotate-12 object-contain drop-shadow-md transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-105"
        />
      )}
    </div>
  );
}

export function StagePreview({ project }: StagePreviewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedPreview = project.previewImage ? resolvePublicUrl(project.previewImage) : undefined;

  if (project.stageKind === 'countdown') {
    return <LiveCountdownStage image={resolvedPreview} />;
  }
  if (project.stageKind === 'minesweeper') {
    return <MinesweeperStage />;
  }
  if (project.stageKind === 'booklist') {
    return <BooklistStage />;
  }
  if (project.stageKind === 'apple-store') {
    return <AppleStoreStage />;
  }
  if (project.stageKind === 'carousel') {
    return <CarouselStage />;
  }
  if (project.stageKind === 'shoe-studio') {
    return <ShoeStudioStage image={resolvedPreview} />;
  }

  if (resolvedPreview && !imgFailed) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[var(--surface-stage)]">
        <img
          src={resolvedPreview}
          alt={`${project.title} preview`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.025]"
        />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--surface-stage)] px-4 text-center">
      <Layers className="h-5 w-5 text-[var(--text-tertiary)]" aria-hidden="true" />
      <span className="font-heading text-[13px] font-medium text-[var(--text-secondary)]">
        {project.title}
      </span>
    </div>
  );
}
