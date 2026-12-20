import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { type ProjectCategory } from '../data/portfolio';

interface Props {
  id: string;
  title: string;
  shortDescription: string;
  systemHighlight?: string;
  language?: string | null;
  isPrivate?: boolean;
  tags: string[];
  link?: string | null;
  category: ProjectCategory;
}

export default function ProjectCardClient({
  id,
  title,
  shortDescription,
  systemHighlight,
  language,
  isPrivate,
  tags,
  link,
  category,
}: Props) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="group relative rounded-2xl border border-white/10 hover:border-[#d8f53e]/50 overflow-hidden blueprint-card h-full flex flex-col"
    >
      <div
        className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
        style={{
          background: `radial-gradient(340px circle at ${mouse.x}px ${mouse.y}px, rgba(216, 245, 62, 0.08), transparent 75%)`,
        }}
      />

      <div className="relative z-10 p-6 h-full flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded border bg-[#d8f53e]/10 text-[#d8f53e] border-[#d8f53e]/25">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d8f53e]" />
                {category}
              </span>
              {language && (
                <span className="text-[11px] font-mono text-zinc-400">
                  {language}
                </span>
              )}
              {isPrivate && (
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#18181b] text-zinc-300 border border-white/15">
                  Private
                </span>
              )}
            </div>

            {link && (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${title} repository or live site`}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-[#d8f53e] hover:bg-white/5 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
          </div>

          <div className="space-y-2">
            <Link
              to={`/projects/${id}`}
              className="block text-xl font-bold text-white group-hover:text-[#d8f53e] transition-colors tracking-tight leading-snug"
            >
              {title}
            </Link>
            <p className="text-zinc-400 text-sm leading-relaxed line-clamp-3">
              {shortDescription}
            </p>
          </div>

          {systemHighlight && (
            <div className="rounded-xl bg-[#0a0a0a] border border-white/8 p-3">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-1">
                System Architecture
              </p>
              <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">
                {systemHighlight}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4 pt-2 border-t border-white/8">
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, 4).map(tag => (
              <span
                key={tag}
                className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0a0a0a] text-zinc-400 border border-white/8"
              >
                {tag}
              </span>
            ))}
          </div>

          <Link
            to={`/projects/${id}`}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#d8f53e] group-hover:text-[#e7fa7c] transition-colors"
          >
            Read details
            <span aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
