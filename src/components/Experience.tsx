import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { type ProjectCategory } from '../data/portfolio';
import { getExperienceWithProjects, type ExperienceWithProjects } from '../lib/experienceContent';
import ExperienceProjectCard from './ExperienceProjectCard';
import WorkCaseStudyModal, { type SelectedWorkProject } from './WorkCaseStudyModal';

export default function Experience() {
  const [layerFilter, setLayerFilter] = useState<'all' | ProjectCategory>('all');
  const [selectedTenureId, setSelectedTenureId] = useState<string>('');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const stepRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const tenures = useMemo(() => getExperienceWithProjects(), []);

  const allWorkProjects: SelectedWorkProject[] = useMemo(
    () =>
      tenures.flatMap(tenure =>
        tenure.built.map(project => ({ tenure, project }))
      ),
    [tenures]
  );

  const visibleEntries = useMemo(
    () =>
      tenures
        .map(entry => ({
          ...entry,
          built:
            layerFilter === 'all'
              ? entry.built
              : entry.built.filter(item => item.layer === layerFilter),
        }))
        .filter(entry => entry.built.length > 0),
    [tenures, layerFilter]
  );

  const activeIndex = useMemo(() => {
    const idx = visibleEntries.findIndex(e => e.id === selectedTenureId);
    return idx >= 0 ? idx : 0;
  }, [visibleEntries, selectedTenureId]);

  const activeEntry: ExperienceWithProjects | undefined = visibleEntries[activeIndex];

  useEffect(() => {
    if (visibleEntries.length === 0) return;

    let rafId = 0;
    const updateActiveFromScroll = () => {
      rafId = 0;
      if (window.innerWidth < 1024) return;

      const anchorY = window.innerHeight * 0.45;
      let bestId = visibleEntries[0].id;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const entry of visibleEntries) {
        const el = stepRefs.current[entry.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const distance = Math.abs(center - anchorY);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestId = entry.id;
        }
      }

      setSelectedTenureId(prev => (prev === bestId ? prev : bestId));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateActiveFromScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [visibleEntries]);

  const scrollToStep = useCallback((id: string) => {
    setSelectedTenureId(id);
    const el = stepRefs.current[id];
    if (el && window.innerWidth >= 1024) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const prevEntry = activeIndex > 0 ? visibleEntries[activeIndex - 1] : null;
  const nextEntry = activeIndex < visibleEntries.length - 1 ? visibleEntries[activeIndex + 1] : null;

  return (
    <section id="experience" className="border-t border-white/8 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-10 border-b border-white/8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="section-eyebrow">01 // Experience &amp; Tenure Builds</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              Production Experience
            </h2>
            <p className="text-zinc-400 text-base leading-relaxed">
              Scroll along the timeline to step through each tenure while the showcase stays pinned. Click any built module to open its 7-part architecture breakdown.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4">
            <div className="flex flex-wrap gap-3 text-xs font-mono">
              <span className="px-3 py-1.5 rounded-lg bg-[#121212] border border-white/10 text-zinc-300">
                <strong className="text-white">3.5+ yrs</strong> Backend &amp; Java
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#121212] border border-white/10 text-zinc-300">
                <strong className="text-white">{tenures.length}</strong> Tenures
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#121212] border border-white/10 text-zinc-300">
                <strong className="text-[#d8f53e]">{allWorkProjects.length}</strong> Systems Built
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter built systems by layer">
              {(['all', 'system', 'trust', 'signal', 'decision'] as const).map(layer => {
                const active = layerFilter === layer;
                return (
                  <button
                    key={layer}
                    type="button"
                    onClick={() => setLayerFilter(layer)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#d8f53e] text-[#0a0a0a] border-[#d8f53e] font-bold'
                        : 'bg-[#121212] text-zinc-400 border-white/10 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {layer === 'all' ? 'All Layers' : layer}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet (< lg) */}
      {activeEntry && (
        <div className="lg:hidden">
          <div className="sticky top-20 z-30 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              {visibleEntries.map((entry, idx) => {
                const isActive = entry.id === activeEntry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedTenureId(entry.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#d8f53e]/15 text-[#d8f53e] border-[#d8f53e]/45 font-bold'
                        : 'bg-[#121212] text-zinc-400 border-white/10'
                    }`}
                  >
                    0{idx + 1} · {entry.company.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-4 sm:px-6 py-8">
            <TenureShowcasePanel
              entry={activeEntry}
              index={activeIndex}
              total={visibleEntries.length}
              prevEntry={prevEntry}
              nextEntry={nextEntry}
              onSelectTenure={id => setSelectedTenureId(id)}
              onSelectProject={setActiveProjectId}
            />
          </div>
        </div>
      )}

      {/* Desktop (lg+): Scrollable Left Timeline + Sticky Right Main Content */}
      {activeEntry && (
        <div className="hidden lg:grid max-w-6xl mx-auto px-6 grid-cols-12 gap-10 items-start py-10">
          <div className="col-span-4 relative before:absolute before:left-[15px] before:top-24 before:bottom-24 before:w-px before:bg-white/10">
            {visibleEntries.map((entry, idx) => {
              const isActive = entry.id === activeEntry.id;
              return (
                <div
                  key={entry.id}
                  ref={el => {
                    stepRefs.current[entry.id] = el;
                  }}
                  className="min-h-[62vh] flex items-center pl-10 relative"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute left-[9px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${
                      isActive
                        ? 'bg-[#d8f53e] border-[#d8f53e] scale-125 shadow-[0_0_16px_rgba(216,245,62,0.65)]'
                        : 'bg-[#0a0a0a] border-zinc-600'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => scrollToStep(entry.id)}
                    className={`w-full text-left rounded-2xl p-5 border transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-[#121212] border-[#d8f53e]/50 opacity-100'
                        : 'bg-[#121212]/40 border-white/8 opacity-50 hover:opacity-85 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                          isActive
                            ? 'bg-[#d8f53e]/15 text-[#d8f53e] border-[#d8f53e]/35'
                            : 'bg-[#0a0a0a] text-zinc-400 border-white/10'
                        }`}
                      >
                        {entry.period}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        0{idx + 1}/0{visibleEntries.length}
                      </span>
                    </div>

                    <h3 className={`text-base font-bold leading-snug ${isActive ? 'text-white' : 'text-zinc-300'}`}>
                      {entry.role}
                    </h3>
                    <p className={`text-xs font-mono mt-1 ${isActive ? 'text-[#d8f53e]' : 'text-zinc-500'}`}>
                      {entry.company}
                    </p>
                    <p className="text-[11px] font-mono text-zinc-500 mt-3">
                      {entry.built.length} {entry.built.length === 1 ? 'system built' : 'systems built'} · {entry.duration}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="col-span-8 sticky top-20 min-h-[calc(100vh-6rem)] flex flex-col justify-center py-4">
            <TenureShowcasePanel
              key={activeEntry.id}
              entry={activeEntry}
              index={activeIndex}
              total={visibleEntries.length}
              prevEntry={prevEntry}
              nextEntry={nextEntry}
              onSelectTenure={scrollToStep}
              onSelectProject={setActiveProjectId}
            />
          </div>
        </div>
      )}

      <WorkCaseStudyModal
        items={allWorkProjects}
        activeId={activeProjectId}
        onSelect={setActiveProjectId}
        onClose={() => setActiveProjectId(null)}
      />
    </section>
  );
}

interface PanelProps {
  entry: ExperienceWithProjects;
  index: number;
  total: number;
  prevEntry: ExperienceWithProjects | null;
  nextEntry: ExperienceWithProjects | null;
  onSelectTenure: (id: string) => void;
  onSelectProject: (id: string) => void;
}

function TenureShowcasePanel({
  entry,
  index,
  total,
  prevEntry,
  nextEntry,
  onSelectTenure,
  onSelectProject,
}: PanelProps) {
  const isLatest = index === 0;
  const isNetsmartzProgression = entry.company.startsWith('Netsmartz');

  return (
    <article className="animate-panel-enter blueprint-panel rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-white/10">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-400">
              Tenure 0{index + 1} / 0{total}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded text-[11px] font-mono border ${
                isLatest
                  ? 'bg-[#d8f53e]/12 text-[#d8f53e] border-[#d8f53e]/35'
                  : 'bg-[#0a0a0a] text-zinc-300 border-white/10'
              }`}
            >
              {entry.period}
            </span>
            <span className="text-[11px] font-mono text-zinc-500">
              {entry.duration} · {entry.employmentType}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {entry.role}
            </h3>
            {isNetsmartzProgression && (
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 text-zinc-300 border border-white/10">
                {entry.id === 'netsmartz-se'
                  ? 'Promoted'
                  : entry.id === 'netsmartz-jse'
                    ? 'Converted FT'
                    : 'Training Track'}
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base font-mono text-[#d8f53e]">{entry.company}</p>
        </div>

        <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 bg-[#0a0a0a] border border-white/10 px-3 py-1.5 rounded-lg self-start shrink-0">
          {entry.built.length} {entry.built.length === 1 ? 'System Built' : 'Systems Built'}
        </span>
      </div>

      <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">{entry.summary}</p>

      <div className="space-y-3">
        <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-400">
          What I Built in This Tenure
        </p>
        <div
          className={`grid grid-cols-1 ${
            entry.built.length > 1 ? 'md:grid-cols-2' : ''
          } gap-4`}
        >
          {entry.built.map(project => (
            <ExperienceProjectCard
              key={project.id}
              project={project}
              onSelect={onSelectProject}
            />
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
        {prevEntry ? (
          <button
            type="button"
            onClick={() => onSelectTenure(prevEntry.id)}
            className="text-xs font-mono text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            ↑ Prev: {prevEntry.role}
          </button>
        ) : (
          <span className="text-xs font-mono text-zinc-600">Latest Role</span>
        )}

        {nextEntry ? (
          <button
            type="button"
            onClick={() => onSelectTenure(nextEntry.id)}
            className="text-xs font-mono text-[#d8f53e] hover:text-[#e7fa7c] transition-colors cursor-pointer"
          >
            Next: {nextEntry.role} ↓
          </button>
        ) : (
          <a
            href="#projects"
            className="text-xs font-mono text-[#d8f53e] hover:text-[#e7fa7c] transition-colors"
          >
            Featured Projects ↓
          </a>
        )}
      </div>
    </article>
  );
}
