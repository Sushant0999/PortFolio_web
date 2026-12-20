import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PROFILE, type ProjectCategory } from '../data/portfolio';
import { getExperienceWithProjects, getProjectEnrichments } from '../lib/experienceContent';
import { withBase } from '../lib/paths';

interface PillarStage {
  id: ProjectCategory;
  step: string;
  title: string;
  role: string;
  detail: string;
}

const PILLARS: PillarStage[] = [
  {
    id: 'signal',
    step: '01',
    title: 'Signals',
    role: 'Ingest & sanitize noisy inputs',
    detail: 'Parsing unstructured SMS alerts, webhooks, sensor frames, and event payloads without assuming clean data.',
  },
  {
    id: 'decision',
    step: '02',
    title: 'Decisions',
    role: 'Convert ambiguity into intent',
    detail: 'Applying deterministic rules, batch pipelines, and ML/LLM inference to route actions safely.',
  },
  {
    id: 'system',
    step: '03',
    title: 'Systems',
    role: 'Architect resilient execution',
    detail: 'Spring Boot microservices, gRPC contracts, Kafka/RabbitMQ queues, and tuned relational stores.',
  },
  {
    id: 'trust',
    step: '04',
    title: 'Trust',
    role: 'Guarantee correctness & privacy',
    detail: 'ACID integrity, Resilience4j fault tolerance, local-first privacy, and automated CI/CD verification.',
  },
];

export default function Hero() {
  const [activePillar, setActivePillar] = useState<ProjectCategory>('system');

  const countByLayer = { signal: 0, decision: 0, system: 0, trust: 0 } as Record<ProjectCategory, number>;
  for (const tenure of getExperienceWithProjects()) {
    for (const item of tenure.built) {
      countByLayer[item.layer] += 1;
    }
  }
  for (const item of Object.values(getProjectEnrichments())) {
    countByLayer[item.category] += 1;
  }

  const selectedStage = PILLARS.find(p => p.id === activePillar) ?? PILLARS[2];

  return (
    <section className="relative py-16 sm:py-24 lg:py-28 px-4 sm:px-6 overflow-hidden">
      <div className="absolute inset-0 blueprint-grid opacity-45 pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left Column: Identity & Primary Actions */}
        <div className="lg:col-span-7 space-y-8">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-white/10 bg-[#121212] text-xs font-mono text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-[#d8f53e]" />
            <span>Java Backend &amp; Distributed Systems Engineer</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.06]">
              Engineering backend systems for{' '}
              <span className="text-[#d8f53e]">reliability at scale.</span>
            </h1>
            <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed font-normal">
              {PROFILE.subtext}
            </p>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href="#experience"
              className="px-6 py-3 rounded-xl button-primary text-sm inline-flex items-center gap-2"
            >
              Experience &amp; Builds
              <span aria-hidden="true">↓</span>
            </a>
            <Link
              to="/projects"
              className="px-6 py-3 rounded-xl button-secondary text-sm font-semibold inline-flex items-center gap-2"
            >
              Explore Projects →
            </Link>
            <Link
              to="/about"
              className="px-4 py-3 rounded-xl text-sm font-mono text-zinc-400 hover:text-[#d8f53e] transition-colors"
            >
              About / CLI
            </Link>
          </div>

          {/* Quick Links */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-zinc-400">
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#d8f53e] transition-colors"
            >
              github/Sushant0999 ↗
            </a>
            <a
              href={PROFILE.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#d8f53e] transition-colors"
            >
              linkedin/sushant0999 ↗
            </a>
            <a
              href={PROFILE.socials.medium}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#d8f53e] transition-colors"
            >
              medium/@sushant0999 ↗
            </a>
            <a
              href={withBase(PROFILE.socials.resume)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#d8f53e] hover:text-[#e7fa7c] transition-colors"
            >
              resume ↗
            </a>
          </div>
        </div>

        {/* Right Column: Interactive 4-Pillar Signal Pipeline */}
        <div className="lg:col-span-5">
          <div className="blueprint-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-400">
                Engineering Lens
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                Click layer to inspect
              </span>
            </div>

            <div className="space-y-2.5">
              {PILLARS.map(stage => {
                const isSelected = stage.id === activePillar;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActivePillar(stage.id)}
                    className={`w-full text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#d8f53e]/10 border-[#d8f53e]/50'
                        : 'bg-[#0a0a0a] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[11px] font-mono text-zinc-500">{stage.step}</span>
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#d8f53e]' : 'bg-zinc-600'}`} />
                        <span className={`text-sm font-bold tracking-tight ${isSelected ? 'text-[#d8f53e]' : 'text-white'}`}>
                          {stage.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400 bg-[#121212] border border-white/10 px-2 py-0.5 rounded">
                        {countByLayer[stage.id]} {countByLayer[stage.id] === 1 ? 'system' : 'systems'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1.5 pl-6">{stage.role}</p>
                  </button>
                );
              })}
            </div>

            {/* Active Pillar Inspector Footer */}
            <div className="rounded-xl bg-[#0a0a0a] border border-white/10 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#d8f53e]">
                  {selectedStage.step} // {selectedStage.title} Layer
                </span>
                <Link
                  to={`/projects?layer=${selectedStage.id}`}
                  className="text-[11px] font-mono text-[#d8f53e] hover:text-[#e7fa7c] transition-colors"
                >
                  Filter projects →
                </Link>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">{selectedStage.detail}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
