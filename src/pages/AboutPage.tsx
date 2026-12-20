import { Link } from 'react-router-dom';
import { EXPERIENCE, PROFILE } from '../data/portfolio';
import { withBase } from '../lib/paths';
import { usePageMeta } from '../lib/usePageMeta';
import Terminal from '../components/Terminal';
import Skills from '../components/Skills';

const PHILOSOPHY = [
  {
    step: '01',
    title: 'Embracing Reality',
    description:
      'Networks fail and data is noisy. I architect event-driven systems that acknowledge real-world constraints rather than assuming ideal conditions.',
  },
  {
    step: '02',
    title: 'Handling Signals',
    description:
      'Whether parsing bank webhooks, SMS alerts, or user activity streams, I build logic layers that sanitize messy, delayed, or duplicated inputs.',
  },
  {
    step: '03',
    title: 'Executing Decisions',
    description:
      'I ensure downstream actions—escrow settlement, batch reporting, or compliance alerts—are deterministic, auditable, and fault-tolerant.',
  },
];

export default function AboutPage() {
  usePageMeta(
    'About',
    'Backend engineer focused on Systems, Signals, and Decisions. Architecting resilient distributed systems and probabilistic-to-deterministic logic layers.'
  );

  return (
    <main className="py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-8">
            <header className="space-y-3">
              <p className="section-eyebrow">About // Engineering Philosophy</p>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                System Thinker. <br />
                <span className="text-[#d8f53e]">Decision Maker.</span>
              </h1>
            </header>

            <div className="space-y-4 text-base text-zinc-300 leading-relaxed">
              <p>
                I build resilient backend architectures using{' '}
                <strong className="text-white">Java, Spring Boot, distributed messaging, and applied ML</strong>{' '}
                that thrive in unpredictable environments. I view software engineering through four connected layers:{' '}
                <strong className="text-[#d8f53e]">Signals, Decisions, Systems, and Trust.</strong>
              </p>
            </div>

            <div className="space-y-4">
              {PHILOSOPHY.map(item => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-[#121212] border border-white/10 hover:border-[#d8f53e]/40 transition-colors p-5 space-y-2"
                >
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider font-bold">
                    <span className="text-zinc-500">{item.step}</span>
                    <span className="text-[#d8f53e]">{item.title}</span>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/projects" className="px-6 py-3 rounded-xl button-primary text-sm">
                Explore Projects →
              </Link>
              <a
                href={withBase(PROFILE.socials.resume)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-xl button-secondary text-sm font-semibold"
              >
                View Resume ↗
              </a>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="blueprint-panel rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                  Engineer Profile
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#d8f53e]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d8f53e]" />
                  3.5+ yrs exp
                </span>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500 font-mono text-xs">Primary Stack</dt>
                  <dd className="text-white font-medium text-right">Java · Spring Boot · SQL</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500 font-mono text-xs">Resilience</dt>
                  <dd className="text-zinc-200 text-right">Resilience4j · Spring Retry</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500 font-mono text-xs">Messaging &amp; Cache</dt>
                  <dd className="text-zinc-200 text-right">Kafka · RabbitMQ · Redis</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500 font-mono text-xs">Infra &amp; CI/CD</dt>
                  <dd className="text-zinc-200 text-right">Docker · Jenkins · K8s · GCP</dd>
                </div>
              </dl>

              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                    Career Timeline
                  </span>
                  <Link to="/#experience" className="text-[11px] font-mono text-[#d8f53e] hover:text-[#e7fa7c]">
                    Full build details →
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {EXPERIENCE.map(exp => (
                    <div
                      key={exp.id}
                      className="rounded-xl bg-[#0a0a0a] border border-white/8 p-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{exp.role}</p>
                        <p className="text-[11px] text-zinc-400 truncate">{exp.company}</p>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-500 shrink-0">{exp.period}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        <section className="space-y-6 pt-12 border-t border-white/10">
          <div className="space-y-2 max-w-2xl">
            <p className="section-eyebrow">CLI Interface</p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Interactive Console
            </h2>
            <p className="text-zinc-400 text-sm">
              Run commands below or tap any quick-command chip to inspect experience, projects, and technical stack.
            </p>
          </div>

          <Terminal />
        </section>

        <section className="pt-12 border-t border-white/10">
          <Skills />
        </section>
      </div>
    </main>
  );
}
