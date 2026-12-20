import { useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';

export interface FlowNode {
  id: string;
  label: string;
  sublabel?: string;
  type: 'client' | 'api' | 'service' | 'queue' | 'cache' | 'database';
  purpose: string;
  why: string;
  benefit: string;
}

export interface SystemFlowDef {
  projectId: string;
  title: string;
  subtitle: string;
  githubUrl: string;
  nodes: FlowNode[];
}

const NODE_STYLES: Record<FlowNode['type'], { bg: string; border: string; color: string; label: string }> = {
  client:   { bg: 'rgba(216,245,62,0.12)', border: '#d8f53e', color: '#d8f53e', label: 'Client' },
  api:      { bg: 'rgba(216,245,62,0.12)', border: '#d8f53e', color: '#d8f53e', label: 'Gateway' },
  service:  { bg: 'rgba(216,245,62,0.12)', border: '#d8f53e', color: '#d8f53e', label: 'Service' },
  queue:    { bg: 'rgba(216,245,62,0.12)', border: '#d8f53e', color: '#d8f53e', label: 'Broker' },
  cache:    { bg: 'rgba(216,245,62,0.12)', border: '#d8f53e', color: '#d8f53e', label: 'Cache' },
  database: { bg: 'rgba(216,245,62,0.12)', border: '#d8f53e', color: '#d8f53e', label: 'Storage' },
};

const FLOW_REPO_MAP: Record<string, string> = {
  'patient-management': 'patient-management-system',
  'microservices': 'microservices_example',
  'url-extractor': 'url_extarctor_springboot_java',
};

function NodeGlyph({ type }: { type: FlowNode['type'] }) {
  switch (type) {
    case 'client':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    case 'api':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case 'service':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case 'queue':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case 'cache':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'database':
      return (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
        </svg>
      );
  }
}

function HorizontalArrow({ delay = 0 }: { delay?: number }) {
  return (
    <div className="hidden md:flex items-center shrink-0 w-10 lg:w-12">
      <svg viewBox="0 0 48 16" className="w-full h-4 overflow-visible">
        <line x1="0" y1="8" x2="40" y2="8" stroke="rgba(148,163,184,0.28)" strokeWidth="1.5" />
        <circle r="2.5" fill="#d8f53e">
          <animateMotion dur="1.8s" repeatCount="indefinite" begin={`${delay}s`} path="M 0 8 L 40 8" />
        </circle>
        <polygon points="40,4.5 47,8 40,11.5" fill="rgba(148,163,184,0.45)" />
      </svg>
    </div>
  );
}

function VerticalArrow() {
  return (
    <div className="flex md:hidden justify-center py-1">
      <svg viewBox="0 0 16 24" className="w-4 h-6">
        <line x1="8" y1="0" x2="8" y2="18" stroke="rgba(148,163,184,0.3)" strokeWidth="1.5" />
        <polygon points="4.5,17 8,23 11.5,17" fill="rgba(148,163,184,0.45)" />
      </svg>
    </div>
  );
}

export function FlowDiagram({ flow, hideCaseStudyLink = false }: { flow: SystemFlowDef; hideCaseStudyLink?: boolean }) {
  const [activeIndex, setActiveIndex] = useState<number>(() => (flow.nodes.length > 1 ? 1 : 0));

  const activeNode = flow.nodes[activeIndex] ?? flow.nodes[0];
  const activeStyle = NODE_STYLES[activeNode.type];
  const repoSlug = FLOW_REPO_MAP[flow.projectId];

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % flow.nodes.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIndex(prev => (prev - 1 + flow.nodes.length) % flow.nodes.length);
    }
  };

  return (
    <div className="blueprint-panel rounded-2xl p-6 sm:p-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">{flow.title}</h3>
          <p className="text-zinc-400 text-xs sm:text-sm font-mono mt-1">{flow.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!hideCaseStudyLink && repoSlug && (
            <Link
              to={`/projects/${repoSlug}`}
              className="px-3 py-1.5 rounded-lg bg-[#d8f53e]/10 border border-[#d8f53e]/30 text-[#d8f53e] hover:bg-[#d8f53e]/20 text-xs font-mono transition-colors"
            >
              Case study →
            </Link>
          )}
          <a
            href={flow.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-[#0a0a0a] border border-white/10 text-zinc-300 hover:text-[#d8f53e] hover:border-[#d8f53e]/40 text-xs font-mono transition-colors"
          >
            GitHub ↗
          </a>
        </div>
      </div>

      {/* Pipeline Nodes: Vertical on Mobile, Horizontal on md+ */}
      <div
        role="tablist"
        aria-label={`${flow.title} pipeline stages`}
        onKeyDown={handleKeyDown}
        className="flex flex-col md:flex-row md:items-center md:justify-between md:overflow-x-auto pb-1"
      >
        {flow.nodes.map((node, i) => {
          const style = NODE_STYLES[node.type];
          const isActive = i === activeIndex;
          return (
            <div key={node.id} className="flex flex-col md:flex-row items-center flex-1 min-w-0">
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(i)}
                className="w-full md:w-full min-w-[112px] rounded-xl border p-3.5 flex md:flex-col items-center md:justify-center gap-3 md:gap-1.5 transition-all cursor-pointer text-left md:text-center"
                style={{
                  background: isActive ? style.bg : '#0a0a0a',
                  borderColor: isActive ? style.border : 'rgba(255,255,255,0.1)',
                  boxShadow: isActive ? `0 0 20px -6px ${style.border}` : 'none',
                }}
              >
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center border shrink-0"
                  style={{
                    color: style.color,
                    borderColor: isActive ? style.border : 'rgba(148,163,184,0.15)',
                    background: 'rgba(13,19,34,0.9)',
                  }}
                >
                  <NodeGlyph type={node.type} />
                </span>
                <div className="min-w-0">
                  <div
                    className="text-xs font-mono font-bold uppercase tracking-wider truncate"
                    style={{ color: isActive ? style.color : '#e2e8f0' }}
                  >
                    {node.label}
                  </div>
                  {node.sublabel && (
                    <div className="text-[10px] font-mono text-zinc-500 truncate mt-0.5">
                      {node.sublabel}
                    </div>
                  )}
                </div>
              </button>
              {i < flow.nodes.length - 1 && (
                <>
                  <HorizontalArrow delay={i * 0.25} />
                  <VerticalArrow />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Node Architectural Inspector */}
      <div
        className="rounded-xl p-5 border transition-colors"
        style={{
          background: activeStyle.bg,
          borderColor: `${activeStyle.border}55`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span style={{ color: activeStyle.color }}>
              <NodeGlyph type={activeNode.type} />
            </span>
            <h4 className="font-bold text-sm text-white">{activeNode.label}</h4>
            {activeNode.sublabel && (
              <span className="text-xs font-mono text-zinc-400">({activeNode.sublabel})</span>
            )}
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-[#0a0a0a] text-zinc-300 border border-white/10">
            Stage 0{activeIndex + 1} · {activeStyle.label}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-zinc-200">
          <div className="space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Purpose</p>
            <p className="leading-relaxed text-zinc-200">{activeNode.purpose}</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Architectural Trade-Off</p>
            <p className="leading-relaxed text-zinc-200">{activeNode.why}</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Performance Impact</p>
            <p className="leading-relaxed text-zinc-200">{activeNode.benefit}</p>
          </div>
        </div>
      </div>

      <p className="text-[11px] font-mono text-zinc-500 text-center">
        Click any stage above or use ← / → arrow keys to inspect architectural trade-offs.
      </p>
    </div>
  );
}

export default function SystemFlow({ flows = [] }: { flows?: SystemFlowDef[] }) {
  const [selectedFlowId, setSelectedFlowId] = useState<string>(flows[0]?.projectId ?? '');
  if (flows.length === 0) return null;
  const currentFlow = flows.find(f => f.projectId === selectedFlowId) ?? flows[0];

  return (
    <section className="py-24 md:py-28 px-4 sm:px-6 border-t border-white/8 relative">
      <div className="max-w-6xl mx-auto relative z-10 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="section-eyebrow">04 // System Flows</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              Architecture Pipelines
            </h2>
            <p className="text-zinc-400 text-base leading-relaxed">
              Interactive request &amp; event topologies. Switch between architectures and inspect every node&apos;s responsibility.
            </p>
          </div>

          {/* Tabbed Switcher */}
          <div
            role="tablist"
            aria-label="Select system architecture diagram"
            className="flex flex-wrap gap-2"
          >
            {flows.map((flow, idx) => {
              const active = flow.projectId === currentFlow.projectId;
              return (
                <button
                  key={flow.projectId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedFlowId(flow.projectId)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#d8f53e]/15 text-[#d8f53e] border-[#d8f53e]/40 font-bold'
                      : 'bg-[#121212] text-zinc-400 border-white/10 hover:text-white hover:border-white/25'
                  }`}
                >
                  0{idx + 1} · {flow.title}
                </button>
              );
            })}
          </div>
        </div>

        <FlowDiagram key={currentFlow.projectId} flow={currentFlow} />
      </div>
    </section>
  );
}
