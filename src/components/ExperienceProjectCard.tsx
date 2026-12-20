import { type ExperienceProject } from '../lib/experienceContent';

interface Props {
  project: ExperienceProject;
  onSelect: (id: string) => void;
}

export default function ExperienceProjectCard({ project, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={() => onSelect(project.id)}
      className="text-left rounded-xl bg-[#0a0a0a] border border-white/10 hover:border-[#d8f53e]/50 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 cursor-pointer group"
    >
      <div className="space-y-2.5 w-full">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border bg-[#d8f53e]/10 text-[#d8f53e] border-[#d8f53e]/25">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d8f53e]" />
            {project.layer}
          </span>
          {project.impact && (
            <span className="text-[10px] font-mono font-semibold text-[#0a0a0a] bg-[#d8f53e] px-2 py-0.5 rounded">
              {project.impact}
            </span>
          )}
        </div>

        <h4 className="text-base font-bold text-white group-hover:text-[#d8f53e] transition-colors leading-snug">
          {project.name}
        </h4>

        <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
          {project.summary}
        </p>
      </div>

      <div className="w-full space-y-3 pt-2 border-t border-white/8">
        <div className="flex flex-wrap gap-1.5">
          {project.tech.map(t => (
            <span
              key={t}
              className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#141414] text-zinc-300 border border-white/8"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-[#d8f53e]">
          <span>7-part architecture &amp; story</span>
          <span aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform">→</span>
        </div>
      </div>
    </button>
  );
}
