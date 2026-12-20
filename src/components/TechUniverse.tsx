import { useState, useEffect, useMemo, useRef, useCallback, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  type GitHubRepo,
  getAllRepos,
  fetchAllReposClient,
  filterRepos,
  mapRepoToTechs,
  mapTextToTechs,
  repoToMapped,
  timeAgo,
} from '../lib/github';
import { getExperienceWithProjects, getProjectEnrichments } from '../lib/experienceContent';
import TechLogo from './TechLogo';

interface TechNode {
  id: string;
  label: string;
  isCore?: boolean;
  pos3d: { x: number; y: number; z: number };
}

const YELLOW = '#d8f53e';
const YELLOW_GLOW = 'rgba(216, 245, 62, 0.24)';

const RAW_TECHS: Omit<TechNode, 'pos3d'>[] = [
  { id: 'spring-boot',  label: 'Spring Boot', isCore: true },
  { id: 'java',         label: 'Java' },
  { id: 'spring-cloud', label: 'Spring Cloud' },
  { id: 'postgresql',   label: 'PostgreSQL' },
  { id: 'mysql',        label: 'MySQL' },
  { id: 'redis',        label: 'Redis' },
  { id: 'kafka',        label: 'Kafka' },
  { id: 'rabbitmq',     label: 'RabbitMQ' },
  { id: 'resilience4j', label: 'Resilience4j' },
  { id: 'spring-batch', label: 'Spring Batch' },
  { id: 'react',        label: 'React' },
  { id: 'typescript',   label: 'TypeScript' },
  { id: 'nextjs',       label: 'Next.js' },
  { id: 'flutter',      label: 'Flutter' },
  { id: 'python',       label: 'Python' },
  { id: 'go',           label: 'Go' },
  { id: 'cpp',          label: 'C++' },
  { id: 'docker',       label: 'Docker' },
  { id: 'jenkins',      label: 'Jenkins' },
  { id: 'kubernetes',   label: 'Kubernetes' },
  { id: 'gcp',          label: 'GCP' },
];

const SPHERE_R = 205;
const FOCAL_LENGTH = 680;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const NODES: TechNode[] = RAW_TECHS.map((item, idx) => {
  if (item.isCore) {
    return { ...item, pos3d: { x: 0, y: 0, z: 0 } };
  }
  const outerIdx = idx - 1;
  const totalOuter = RAW_TECHS.length - 1;
  const y = 1 - ((outerIdx + 0.5) / totalOuter) * 2;
  const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN_ANGLE * outerIdx;
  return {
    ...item,
    pos3d: {
      x: Math.cos(theta) * radiusAtY * SPHERE_R,
      y: y * SPHERE_R,
      z: Math.sin(theta) * radiusAtY * SPHERE_R,
    },
  };
});

const RING_SEGMENTS = 48;
const WIREFRAME_RINGS: { x: number; y: number; z: number }[][] = [
  Array.from({ length: RING_SEGMENTS + 1 }, (_, i) => {
    const a = (i / RING_SEGMENTS) * Math.PI * 2;
    return { x: Math.cos(a) * SPHERE_R, y: 0, z: Math.sin(a) * SPHERE_R };
  }),
  Array.from({ length: RING_SEGMENTS + 1 }, (_, i) => {
    const a = (i / RING_SEGMENTS) * Math.PI * 2;
    return { x: Math.cos(a) * SPHERE_R, y: Math.sin(a) * SPHERE_R, z: 0 };
  }),
  Array.from({ length: RING_SEGMENTS + 1 }, (_, i) => {
    const a = (i / RING_SEGMENTS) * Math.PI * 2;
    return { x: 0, y: Math.cos(a) * SPHERE_R, z: Math.sin(a) * SPHERE_R };
  }),
];

function project3D(
  p: { x: number; y: number; z: number },
  rx: number,
  ry: number,
  cx: number,
  cy: number,
  baseScale: number
) {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);

  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  const perspective = FOCAL_LENGTH / (FOCAL_LENGTH - z2);
  const sx = cx + x1 * perspective * baseScale;
  const sy = cy + y2 * perspective * baseScale;

  return { sx, sy, z: z2, perspective };
}

export default function TechUniverse() {
  const enrichments = useMemo(() => getProjectEnrichments(), []);
  const snapshot = useMemo(() => filterRepos(getAllRepos()), []);
  const [repos, setRepos] = useState<GitHubRepo[]>(snapshot);
  const [loading, setLoading] = useState(snapshot.length === 0);
  const [userSelectedId, setUserSelectedId] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lineRefs = useRef<Record<string, SVGLineElement | null>>({});
  const ringRefs = useRef<(SVGPolylineElement | null)[]>([]);

  const rotRef = useRef({ rx: 0.28, ry: 0.45 });
  const velRef = useRef({ vx: 0, vy: 0 });
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });
  const hoveredRef = useRef(false);

  useEffect(() => {
    if (snapshot.length > 0) return;
    let active = true;
    fetchAllReposClient()
      .then(data => {
        if (active) {
          setRepos(filterRepos(data));
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [snapshot.length]);

  const productionProjects = useMemo(() => {
    return getExperienceWithProjects().flatMap(tenure =>
      tenure.built.map(project => ({
        tenureId: tenure.id,
        company: tenure.company,
        role: tenure.role,
        period: tenure.period,
        project,
        techs: mapTextToTechs(
          `${project.name} ${project.summary} ${project.tech.join(' ')} ${project.body}`
        ),
      }))
    );
  }, []);

  const countsByTech = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const node of NODES) counts[node.id] = 0;

    for (const r of repos) {
      for (const t of mapRepoToTechs(r)) {
        if (counts[t] !== undefined) counts[t] += 1;
      }
    }
    for (const p of productionProjects) {
      for (const t of p.techs) {
        if (counts[t] !== undefined) counts[t] += 1;
      }
    }
    return counts;
  }, [repos, productionProjects]);

  const selected = useMemo(() => {
    if (userSelectedId) {
      return NODES.find(n => n.id === userSelectedId) ?? NODES[0];
    }
    if ((countsByTech['spring-boot'] ?? 0) > 0) {
      return NODES[0];
    }
    const firstWithMatches = NODES.find(n => (countsByTech[n.id] ?? 0) > 0);
    return firstWithMatches ?? NODES[0];
  }, [userSelectedId, countsByTech]);

  const panelRepos = useMemo(
    () => repos.filter(r => mapRepoToTechs(r).includes(selected.id)).map(repoToMapped),
    [repos, selected.id]
  );

  const panelProd = useMemo(
    () => productionProjects.filter(p => p.techs.includes(selected.id)),
    [productionProjects, selected.id]
  );

  const allConnections = useMemo(() => {
    const pairs = new Set<string>();
    const addEdges = (techs: string[]) => {
      for (let i = 0; i < techs.length; i++) {
        for (let j = i + 1; j < techs.length; j++) {
          const a = techs[i];
          const b = techs[j];
          pairs.add(a < b ? `${a}:${b}` : `${b}:${a}`);
        }
      }
    };

    repos.forEach(r => addEdges(mapRepoToTechs(r)));
    productionProjects.forEach(p => addEdges(p.techs));

    return Array.from(pairs).map(p => p.split(':'));
  }, [repos, productionProjects]);

  const render3DFrame = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width === 0 || height === 0) return;

    const cx = width / 2;
    const cy = height / 2;
    const baseScale = Math.min(width, height) / 560;
    const { rx, ry } = rotRef.current;

    const projected: Record<string, { sx: number; sy: number; z: number; perspective: number }> = {};

    for (const node of NODES) {
      const proj = project3D(node.pos3d, rx, ry, cx, cy, baseScale);
      projected[node.id] = proj;

      const el = nodeRefs.current[node.id];
      if (!el) continue;

      const isActive = selected.id === node.id;
      const depthNorm = (proj.z + SPHERE_R) / (2 * SPHERE_R);
      const nodeScale = node.isCore
        ? isActive ? 1.12 : 1
        : (0.72 + depthNorm * 0.44) * (isActive ? 1.14 : 1);
      const opacity = node.isCore ? 1 : isActive ? 1 : 0.42 + depthNorm * 0.58;
      const zIndex = Math.round(200 + proj.z) + (isActive ? 500 : 0);

      el.style.transform = `translate3d(${proj.sx}px, ${proj.sy}px, 0) translate(-50%, -50%) scale(${nodeScale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zIndex);
    }

    WIREFRAME_RINGS.forEach((ring, ringIdx) => {
      const poly = ringRefs.current[ringIdx];
      if (!poly) return;
      const pts = ring
        .map(pt => {
          const p = project3D(pt, rx, ry, cx, cy, baseScale);
          return `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
        })
        .join(' ');
      poly.setAttribute('points', pts);
    });

    for (const [idA, idB] of allConnections) {
      const key = `${idA}-${idB}`;
      const line = lineRefs.current[key];
      const pA = projected[idA];
      const pB = projected[idB];
      if (!line || !pA || !pB) continue;

      const isConnected = selected.id === idA || selected.id === idB;
      const avgDepth = ((pA.z + pB.z) / 2 + SPHERE_R) / (2 * SPHERE_R);

      line.setAttribute('x1', pA.sx.toFixed(1));
      line.setAttribute('y1', pA.sy.toFixed(1));
      line.setAttribute('x2', pB.sx.toFixed(1));
      line.setAttribute('y2', pB.sy.toFixed(1));
      line.setAttribute('stroke', isConnected ? YELLOW : 'rgba(255,255,255,0.28)');
      line.setAttribute('stroke-width', isConnected ? '1.6' : '0.65');
      line.style.opacity = isConnected
        ? (0.55 + avgDepth * 0.4).toFixed(2)
        : (0.05 + avgDepth * 0.12).toFixed(2);
    }
  }, [allConnections, selected.id]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const tick = () => {
      if (!dragRef.current.active) {
        if (Math.abs(velRef.current.vx) > 0.0001 || Math.abs(velRef.current.vy) > 0.0001) {
          rotRef.current.rx += velRef.current.vx;
          rotRef.current.ry += velRef.current.vy;
          velRef.current.vx *= 0.93;
          velRef.current.vy *= 0.93;
        } else if (autoRotate && !hoveredRef.current && !prefersReducedMotion) {
          rotRef.current.ry += 0.0032;
        }
      }

      render3DFrame();
      if (!document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    render3DFrame();
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    const onResize = () => render3DFrame();
    const onVisibility = () => {
      if (!document.hidden && !prefersReducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [autoRotate, render3DFrame]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-controls]')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: 0,
    };
    velRef.current = { vx: 0, vy: 0 };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.moved += Math.hypot(dx, dy);

    const sens = 0.0065;
    rotRef.current.ry += dx * sens;
    rotRef.current.rx -= dy * sens;
    velRef.current = { vx: -dy * sens * 0.45, vy: dx * sens * 0.45 };
    render3DFrame();
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const resetView = () => {
    rotRef.current = { rx: 0.28, ry: 0.45 };
    velRef.current = { vx: 0, vy: 0 };
    render3DFrame();
  };

  return (
    <section className="py-24 md:py-28 px-4 sm:px-6 border-t border-white/8 relative overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-2xl">
            <p className="section-eyebrow">03 // Tech Universe</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              3D Technology Graph
            </h2>
            <p className="text-zinc-400 text-base leading-relaxed">
              Interactive 3D spherical constellation of my full engineering stack. Drag anywhere to rotate in 3D, or select any node to inspect production systems and GitHub repositories.
            </p>
          </div>
          <span className="text-xs font-mono text-zinc-300 bg-[#121212] border border-white/10 px-3 py-1.5 rounded-lg self-start md:self-auto">
            {NODES.length} Technologies · 3D Sphere
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onMouseEnter={() => {
                hoveredRef.current = true;
              }}
              onMouseLeave={() => {
                hoveredRef.current = false;
              }}
              className={`relative w-full h-[430px] sm:h-[520px] lg:h-[580px] blueprint-panel rounded-2xl overflow-hidden select-none touch-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${YELLOW_GLOW}, transparent 62%)`,
                }}
              />

              <div className="absolute top-3.5 left-3.5 right-3.5 z-[900] flex items-center justify-between gap-2 pointer-events-none">
                <span className="px-2.5 py-1 rounded-md bg-[#0a0a0a]/90 border border-white/10 text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                  Drag to rotate 3D
                </span>

                <div className="flex items-center gap-1.5 pointer-events-auto">
                  <button
                    type="button"
                    data-controls="true"
                    onClick={() => setAutoRotate(prev => !prev)}
                    className={`px-2.5 py-1 rounded-md border text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                      autoRotate
                        ? 'bg-[#d8f53e]/15 text-[#d8f53e] border-[#d8f53e]/40'
                        : 'bg-[#0a0a0a]/90 text-zinc-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {autoRotate ? 'Auto-Spin: On' : 'Auto-Spin: Off'}
                  </button>
                  <button
                    type="button"
                    data-controls="true"
                    onClick={resetView}
                    className="px-2.5 py-1 rounded-md bg-[#0a0a0a]/90 border border-white/10 text-[10px] font-mono uppercase tracking-wider text-zinc-400 hover:text-[#d8f53e] transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {WIREFRAME_RINGS.map((_, idx) => (
                  <polyline
                    key={idx}
                    ref={el => {
                      ringRefs.current[idx] = el;
                    }}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="0.8"
                    strokeDasharray="3 6"
                  />
                ))}

                {allConnections.map(([idA, idB]) => {
                  const key = `${idA}-${idB}`;
                  const isConnected = selected.id === idA || selected.id === idB;
                  return (
                    <line
                      key={key}
                      ref={el => {
                        lineRefs.current[key] = el;
                      }}
                      strokeDasharray={isConnected ? '5 4' : undefined}
                      className={isConnected ? 'animate-dash' : undefined}
                    />
                  );
                })}
              </svg>

              {NODES.map(n => {
                const isActive = selected.id === n.id;
                const baseSize = n.isCore ? 78 : 56;
                return (
                  <button
                    key={n.id}
                    ref={el => {
                      nodeRefs.current[n.id] = el;
                    }}
                    type="button"
                    onClick={() => {
                      if (dragRef.current.moved < 8) {
                        setUserSelectedId(n.id);
                      }
                    }}
                    title={n.label}
                    aria-label={`Inspect ${n.label} systems and repositories`}
                    aria-pressed={isActive}
                    className="absolute top-0 left-0 rounded-full border flex flex-col items-center justify-center transition-[border-color,box-shadow,background] duration-200 cursor-pointer will-change-transform"
                    style={{
                      width: baseSize,
                      height: baseSize,
                      borderColor: isActive ? YELLOW : 'rgba(255,255,255,0.18)',
                      background: isActive
                        ? `radial-gradient(circle, ${YELLOW_GLOW}, #0a0a0a 85%)`
                        : 'rgba(18, 18, 18, 0.94)',
                      boxShadow: isActive ? `0 0 26px ${YELLOW_GLOW}` : '0 8px 20px rgba(0,0,0,0.75)',
                    }}
                  >
                    <TechLogo
                      id={n.id}
                      className={n.isCore ? 'w-7 h-7' : 'w-5 h-5'}
                    />
                    <span
                      className="font-mono text-zinc-100 leading-none mt-1 px-1 truncate max-w-full"
                      style={{ fontSize: n.isCore ? '8.5px' : '7.5px' }}
                    >
                      {n.label}
                    </span>
                  </button>
                );
              })}

              {loading && (
                <div className="absolute inset-0 bg-[#0a0a0a]/75 flex items-center justify-center pointer-events-none z-[950]">
                  <p className="text-zinc-400 text-xs font-mono animate-pulse">Syncing GitHub graph…</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {NODES.map(n => {
                const isActive = n.id === selected.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setUserSelectedId(n.id)}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#d8f53e]/15 text-[#d8f53e] border-[#d8f53e]/50'
                        : 'bg-[#121212] text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <TechLogo id={n.id} className="w-3.5 h-3.5 shrink-0" />
                    <span>{n.label}</span>
                    <span className="text-[10px] opacity-60">({countsByTech[n.id] ?? 0})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="blueprint-panel rounded-2xl p-6 space-y-5 min-h-[460px]">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-xl border border-[#d8f53e]/60 bg-[#d8f53e]/12 flex items-center justify-center">
                    <TechLogo id={selected.id} className="w-6 h-6" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white leading-tight">{selected.label}</h3>
                    <p className="text-xs font-mono text-zinc-400">
                      {panelProd.length} production · {panelRepos.length} GitHub{' '}
                      {panelRepos.length === 1 ? 'repo' : 'repos'}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                  Inspector
                </span>
              </div>

              <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1">
                {panelProd.length === 0 && panelRepos.length === 0 && (
                  <div className="rounded-xl bg-[#0a0a0a] border border-white/8 p-5 text-xs text-zinc-400">
                    Used across engineering workflows and system design. Tag a repository with{' '}
                    <code className="text-[#d8f53e] font-mono">portfolio</code> on GitHub to link code here.
                  </div>
                )}

                {panelProd.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#d8f53e]">
                      Production Experience
                    </p>
                    {panelProd.map(item => (
                      <a
                        key={item.project.id}
                        href={`#tenure-${item.tenureId}`}
                        className="block rounded-xl bg-[#0a0a0a] border border-white/10 hover:border-[#d8f53e]/45 p-4 transition-colors space-y-1.5 group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-sm text-white group-hover:text-[#d8f53e] transition-colors">
                            {item.project.name} →
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                            {item.period}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#d8f53e]">
                          {item.role} · {item.company}
                        </p>
                        <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                          {item.project.summary}
                        </p>
                      </a>
                    ))}
                  </div>
                )}

                {panelRepos.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#d8f53e]">
                      GitHub Repositories
                    </p>
                    {panelRepos.map(r => {
                      const hasCaseStudy = Boolean(enrichments[r.name]);
                      return (
                        <div
                          key={r.name}
                          className="rounded-xl bg-[#0a0a0a] border border-white/10 hover:border-[#d8f53e]/45 p-4 transition-colors space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            {hasCaseStudy || (r.isPrivate && !r.homepage) ? (
                              <Link
                                to={`/projects/${r.name}`}
                                className="font-bold text-sm text-white hover:text-[#d8f53e] transition-colors"
                              >
                                {r.displayName} →
                              </Link>
                            ) : (
                              <a
                                href={r.homepage || r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-bold text-sm text-white hover:text-[#d8f53e] transition-colors"
                              >
                                {r.displayName} ↗
                              </a>
                            )}

                            <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500 shrink-0">
                              {r.isPrivate && (
                                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#18181b] text-zinc-300 border border-white/15">
                                  Private
                                </span>
                              )}
                              {r.stars > 0 && <span>★ {r.stars}</span>}
                              <span>{timeAgo(r.updatedAt)}</span>
                            </div>
                          </div>

                          <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                            {r.description}
                          </p>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <div className="flex flex-wrap gap-1.5">
                              {r.features.map(f => (
                                <span
                                  key={f}
                                  className="text-[10px] font-mono px-2 py-0.5 rounded border border-[#d8f53e]/30 text-[#d8f53e] bg-[#d8f53e]/10"
                                >
                                  {f}
                                </span>
                              ))}
                            </div>
                            {hasCaseStudy && !r.isPrivate && (
                              <a
                                href={r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] font-mono text-zinc-500 hover:text-[#d8f53e] shrink-0"
                              >
                                GitHub ↗
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
