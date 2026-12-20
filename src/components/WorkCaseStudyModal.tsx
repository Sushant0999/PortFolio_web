import { useEffect } from 'react';
import { type ExperienceEntry } from '../data/portfolio';
import { type ExperienceProject } from '../lib/experienceContent';
import MarkdownRenderer from '../lib/markdown';

export interface SelectedWorkProject {
  tenure: ExperienceEntry;
  project: ExperienceProject;
}

interface Props {
  items: SelectedWorkProject[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export default function WorkCaseStudyModal({ items, activeId, onSelect, onClose }: Props) {
  const currentIndex = items.findIndex(item => item.project.id === activeId);
  const current = currentIndex >= 0 ? items[currentIndex] : null;

  useEffect(() => {
    if (!current) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && currentIndex < items.length - 1) {
        onSelect(items[currentIndex + 1].project.id);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onSelect(items[currentIndex - 1].project.id);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [current, currentIndex, items, onClose, onSelect]);

  if (!current) return null;

  const { tenure, project } = current;
  const markdown = project.body;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < items.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="work-case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0e0e0e] border border-white/15 shadow-2xl flex flex-col"
      >
        <div className="sticky top-0 z-10 bg-[#0e0e0e]/95 backdrop-blur-md border-b border-white/10 px-5 sm:px-7 py-4 flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-400">
              <span className="text-[#d8f53e]">{tenure.company}</span>
              <span>·</span>
              <span>{tenure.role}</span>
              <span>·</span>
              <span>{tenure.period}</span>
            </div>
            <h3 id="work-case-study-title" className="text-lg sm:text-2xl font-black text-white tracking-tight">
              {project.name}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {project.impact && (
                <span className="text-[10px] font-mono font-semibold text-[#0a0a0a] bg-[#d8f53e] px-2 py-0.5 rounded">
                  {project.impact}
                </span>
              )}
              {project.tech.map(t => (
                <span
                  key={t}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161616] text-zinc-300 border border-white/10"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project breakdown"
            className="w-9 h-9 rounded-lg border border-white/15 bg-[#141414] text-zinc-300 hover:text-[#d8f53e] hover:border-[#d8f53e]/40 flex items-center justify-center shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-5 sm:p-7 flex-1">
          {markdown ? (
            <MarkdownRenderer content={markdown} />
          ) : (
            <div className="rounded-xl bg-[#141414] border border-white/10 p-6 space-y-2 text-sm text-zinc-300">
              <p>{project.summary}</p>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-[#0e0e0e]/95 backdrop-blur-md border-t border-white/10 px-5 sm:px-7 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onSelect(items[currentIndex - 1].project.id)}
            className="px-3.5 py-2 rounded-lg border border-white/10 bg-[#141414] text-xs font-mono text-zinc-300 hover:text-[#d8f53e] hover:border-[#d8f53e]/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            ← Prev Project
          </button>

          <span className="text-[11px] font-mono text-zinc-500">
            {currentIndex + 1} / {items.length}
          </span>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onSelect(items[currentIndex + 1].project.id)}
            className="px-3.5 py-2 rounded-lg border border-white/10 bg-[#141414] text-xs font-mono text-zinc-300 hover:text-[#d8f53e] hover:border-[#d8f53e]/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            Next Project →
          </button>
        </div>
      </div>
    </div>
  );
}
