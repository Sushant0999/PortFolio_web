import { useState, useEffect, useRef, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { PROFILE } from '../data/portfolio';
import { getAllRepos, humanName } from '../lib/github';
import { getExperienceWithProjects, getProjectEnrichments } from '../lib/experienceContent';
import { withBase } from '../lib/paths';

type CommandHistory = {
  command: string;
  output: ReactNode;
};

const QUICK_COMMANDS = ['help', 'experience', 'projects', 'skills', 'pillars', 'about', 'contact', 'clear'] as const;

export default function Terminal() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<CommandHistory[]>(() => [
    {
      command: '',
      output: (
        <span className="text-[#d8f53e]">
          &gt; portfolio_console initialized. Type &quot;help&quot; or click a command above.
        </span>
      ),
    },
  ]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const emailAddress = PROFILE.socials.email.replace(/^mailto:/, '');

  const commands: Record<string, () => ReactNode> = {
    help: () => (
      <div className="text-zinc-300 space-y-1.5">
        <p className="text-zinc-400">Available commands (type or click a chip above):</p>
        <div className="grid grid-cols-[110px_1fr] gap-y-1 gap-x-3 text-xs">
          <span className="text-[#d8f53e]">about</span>
          <span>Profile narrative &amp; engineering philosophy</span>
          <span className="text-[#d8f53e]">experience</span>
          <span>Work tenures &amp; systems built in production</span>
          <span className="text-[#d8f53e]">projects</span>
          <span>Portfolio-tagged GitHub repositories</span>
          <span className="text-[#d8f53e]">pillars</span>
          <span>Signals → Decisions → Systems → Trust framework</span>
          <span className="text-[#d8f53e]">skills</span>
          <span>Languages, frameworks &amp; infrastructure stack</span>
          <span className="text-[#d8f53e]">contact</span>
          <span>GitHub, LinkedIn, Medium &amp; email</span>
          <span className="text-[#d8f53e]">resume</span>
          <span>Open resume</span>
          <span className="text-[#d8f53e]">clear</span>
          <span>Clear terminal output</span>
        </div>
      </div>
    ),
    about: () => (
      <div className="text-zinc-300 space-y-1.5 text-xs">
        <p>
          <span className="text-[#d8f53e] font-bold">{PROFILE.name}</span> — {PROFILE.title}
        </p>
        {PROFILE.bio.map((para, i) => (
          <p key={i} className="text-zinc-400 leading-relaxed">{para}</p>
        ))}
      </div>
    ),
    experience: () => (
      <div className="text-zinc-300 space-y-2.5 text-xs">
        {getExperienceWithProjects().map(exp => (
          <div key={exp.id} className="border-l-2 border-[#d8f53e]/50 pl-3 space-y-1">
            <p className="text-white font-bold">
              {exp.role} <span className="text-[#d8f53e]">@ {exp.company}</span>{' '}
              <span className="text-zinc-500">({exp.period})</span>
            </p>
            <p className="text-zinc-400">
              Built: {exp.built.map(b => b.name).join(' · ')}
            </p>
          </div>
        ))}
      </div>
    ),
    projects: () => {
      const repos = getAllRepos();
      const enrichments = getProjectEnrichments();
      if (repos.length === 0) {
        return (
          <p className="text-zinc-400 text-xs">
            No snapshotted GitHub repositories in this build — visit the Projects page for live GitHub sync.
          </p>
        );
      }
      return (
        <div className="text-zinc-300 space-y-1.5 text-xs">
          <p className="text-[#d8f53e]">Portfolio-Tagged Repositories ({repos.length}):</p>
          {repos.slice(0, 8).map(repo => {
            const e = enrichments[repo.name];
            return (
              <p key={repo.name}>
                <span className="text-white font-semibold">{e?.title ?? humanName(repo.name)}</span>{' '}
                {repo.language && <span className="text-zinc-500">[{repo.language}]</span>} —{' '}
                {e?.shortDescription ?? repo.description ?? 'GitHub repository'}
              </p>
            );
          })}
        </div>
      );
    },
    pillars: () => (
      <div className="text-zinc-300 space-y-1 text-xs">
        <p><span className="text-[#d8f53e] font-bold">01 Signals</span> — Sanitize noisy webhooks, SMS, and telemetry inputs.</p>
        <p><span className="text-[#d8f53e] font-bold">02 Decisions</span> — Deterministic rules, batch pipelines, and ML inference.</p>
        <p><span className="text-[#d8f53e] font-bold">03 Systems</span> — Spring Boot microservices, gRPC, Kafka/RabbitMQ, SQL.</p>
        <p><span className="text-[#d8f53e] font-bold">04 Trust</span> — Resilience4j fault tolerance, ACID integrity, privacy-by-design.</p>
      </div>
    ),
    skills: () => (
      <div className="text-zinc-300 space-y-1 text-xs">
        <p><span className="text-[#d8f53e]">Languages:</span> Java, Python, TypeScript, SQL, C++</p>
        <p><span className="text-[#d8f53e]">Backend &amp; Frameworks:</span> Spring Boot, Spring Cloud, Spring Batch, Resilience4j, React, Flutter</p>
        <p><span className="text-[#d8f53e]">Infra &amp; Messaging:</span> PostgreSQL, MySQL, Redis, Kafka, RabbitMQ, Docker, Jenkins, K8s, GCP</p>
      </div>
    ),
    contact: () => (
      <div className="text-zinc-300 space-y-1 text-xs">
        <p>GitHub: <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" className="text-[#d8f53e] hover:underline">{PROFILE.socials.github}</a></p>
        <p>LinkedIn: <a href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer" className="text-[#d8f53e] hover:underline">{PROFILE.socials.linkedin}</a></p>
        <p>Medium: <a href={PROFILE.socials.medium} target="_blank" rel="noopener noreferrer" className="text-[#d8f53e] hover:underline">{PROFILE.socials.medium}</a></p>
        <p>Email: <a href={`mailto:${emailAddress}`} className="text-[#d8f53e] hover:underline">{emailAddress}</a></p>
      </div>
    ),
    resume: () => (
      <div className="text-zinc-300 text-xs">
        Resume: <a href={withBase(PROFILE.socials.resume)} target="_blank" rel="noopener noreferrer" className="text-[#d8f53e] hover:underline">View Resume ↗</a>
      </div>
    ),
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  const executeCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      setHistory([]);
      setInput('');
      setHistoryIndex(-1);
      return;
    }

    const output = commands[cmd]
      ? commands[cmd]()
      : <span className="text-zinc-400 text-xs">Command not found: &quot;{cmd}&quot;. Type &quot;help&quot; for available commands.</span>;

    setHistory(prev => [...prev, { command: raw.trim(), output }]);
    setCmdHistory(prev => [raw.trim(), ...prev]);
    setHistoryIndex(-1);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeCommand(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, cmdHistory.length - 1);
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = QUICK_COMMANDS.find(c => c.startsWith(q));
      if (match) setInput(match);
    }
  };

  return (
    <div className="w-full blueprint-panel rounded-2xl overflow-hidden font-mono text-sm flex flex-col">
      <div className="bg-[#0a0a0a] px-4 py-3 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#d8f53e]" />
          </div>
          <span className="text-zinc-400 text-xs">sushant@portfolio:~</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_COMMANDS.map(cmd => (
            <button
              key={cmd}
              type="button"
              onClick={() => executeCommand(cmd)}
              className="px-2 py-0.5 rounded bg-[#141414] border border-white/10 hover:border-[#d8f53e]/50 text-[11px] text-zinc-300 hover:text-[#d8f53e] transition-colors cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onClick={() => inputRef.current?.focus()}
        className="p-4 sm:p-5 h-[340px] overflow-y-auto space-y-3 bg-[#0a0a0a] cursor-text"
      >
        {history.map((entry, i) => (
          <div key={i} className="space-y-1">
            {entry.command && (
              <div className="flex gap-2 text-xs text-zinc-400">
                <span className="text-[#d8f53e]">➜</span>
                <span className="text-zinc-500">~</span>
                <span className="text-white">{entry.command}</span>
              </div>
            )}
            <div className={entry.command ? 'pl-5' : ''}>{entry.output}</div>
          </div>
        ))}

        <form onSubmit={handleSubmit} className="flex items-center gap-2 text-xs text-zinc-400 pt-1">
          <span className="text-[#d8f53e]">➜</span>
          <span className="text-zinc-500">~</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type a command (Tab to autocomplete)..."
            aria-label="Terminal command input"
            className="bg-transparent border-none outline-none flex-1 text-white placeholder-zinc-600 focus:ring-0 p-0"
          />
        </form>
      </div>
    </div>
  );
}
