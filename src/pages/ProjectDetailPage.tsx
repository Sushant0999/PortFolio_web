import { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAllRepos, getRepo, displayTopics, type GitHubRepo, timeAgo, humanName } from '../lib/github';
import { usePageMeta } from '../lib/usePageMeta';
import { getProjectDoc, getProjectDocs } from '../lib/experienceContent';
import MarkdownRenderer from '../lib/markdown';

export default function ProjectDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const projectDoc = useMemo(() => getProjectDoc(id), [id]);
  const allDocs = useMemo(() => getProjectDocs(), []);

  const cachedRepo = getAllRepos().find(r => r.name.toLowerCase() === id.toLowerCase()) ?? null;
  const [remoteResult, setRemoteResult] = useState<{ id: string; repo: GitHubRepo | null } | null>(null);

  useEffect(() => {
    if (cachedRepo) return;
    let active = true;
    getRepo(id)
      .then(fetched => {
        if (active) setRemoteResult({ id, repo: fetched });
      })
      .catch(() => {
        if (active) setRemoteResult({ id, repo: null });
      });
    return () => { active = false; };
  }, [id, cachedRepo]);

  const resolvedForId = remoteResult?.id === id ? remoteResult : null;
  const repo = cachedRepo ?? resolvedForId?.repo ?? null;
  const resolving = !cachedRepo && !projectDoc && !resolvedForId;

  const fallbackRepo: GitHubRepo | null = projectDoc
    ? {
        id: 0,
        name: projectDoc.id,
        full_name: `Sushant0999/${projectDoc.id}`,
        html_url: projectDoc.githubUrl ?? `https://github.com/Sushant0999/${projectDoc.id}`,
        description: projectDoc.shortDescription ?? null,
        homepage: projectDoc.homepage ?? null,
        fork: false,
        archived: false,
        topics: projectDoc.tags,
        language: projectDoc.language ?? null,
        stargazers_count: 0,
        forks_count: 0,
        watchers_count: 0,
        updated_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        open_issues_count: 0,
        size: 0,
        license: null,
        default_branch: 'main',
      }
    : null;

  const activeRepo = repo ?? fallbackRepo;

  const title = projectDoc?.title ?? (activeRepo ? humanName(activeRepo.name) : humanName(id));
  const desc =
    projectDoc?.shortDescription ??
    activeRepo?.description ??
    `Explore technical details and architecture for ${title}.`;

  usePageMeta(title, desc);

  const relatedStudies = useMemo(() => {
    const others = allDocs.filter(doc => doc.id.toLowerCase() !== id.toLowerCase());
    if (projectDoc) {
      others.sort((a, b) => {
        const aSame = a.category === projectDoc.category ? 0 : 1;
        const bSame = b.category === projectDoc.category ? 0 : 1;
        return aSame - bSame;
      });
    }
    return others.slice(0, 3);
  }, [id, projectDoc, allDocs]);

  if (resolving) {
    return (
      <main className="py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-zinc-400 text-sm font-mono animate-pulse">Loading project details…</p>
        </div>
      </main>
    );
  }

  if (!activeRepo) {
    return (
      <main className="py-24 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto blueprint-panel rounded-2xl p-10 text-center space-y-5">
          <p className="section-eyebrow">404 // Not Found</p>
          <h1 className="text-3xl font-black tracking-tight text-white">Project Not Found</h1>
          <p className="text-zinc-400 text-sm">No portfolio-tagged repository or case study matched &ldquo;{id}&rdquo;.</p>
          <Link to="/projects" className="inline-block px-5 py-2.5 rounded-xl button-primary text-xs font-mono uppercase tracking-wider">
            ← Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  const homepageUrl = projectDoc?.homepage ?? activeRepo.homepage;
  const githubUrl = projectDoc?.githubUrl ?? activeRepo.html_url;
  const visibleTopics =
    displayTopics(activeRepo.topics).length > 0
      ? displayTopics(activeRepo.topics)
      : (projectDoc?.tags ?? []);

  return (
    <main className="py-14 sm:py-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-400">
          <Link to="/projects" className="hover:text-[#d8f53e] transition-colors">
            Projects
          </Link>
          <span>/</span>
          {projectDoc && (
            <>
              <Link to={`/projects?layer=${projectDoc.category}`} className="capitalize hover:text-[#d8f53e] transition-colors">
                {projectDoc.category}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-zinc-200 truncate">{title}</span>
        </nav>

        <header className="blueprint-panel rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-300 px-2.5 py-1 rounded-md bg-[#0a0a0a] border border-white/10">
                  <span className="w-2 h-2 rounded-full bg-[#d8f53e]" />
                  {activeRepo.language ?? projectDoc?.language ?? 'Repository'}
                </span>

                {activeRepo.private && (
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#18181b] text-zinc-300 border border-white/15">
                    Private Repository
                  </span>
                )}

                {projectDoc && (
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md border bg-[#d8f53e]/10 text-[#d8f53e] border-[#d8f53e]/25">
                    {projectDoc.category} layer
                  </span>
                )}

                {projectDoc?.featured && (
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#d8f53e] text-[#0a0a0a] font-bold">
                    Featured
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
                {title}
              </h1>

              <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">{desc}</p>
            </div>

            <div className="flex flex-wrap lg:flex-col gap-3 shrink-0">
              {!activeRepo.private && githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl button-primary text-xs font-mono uppercase tracking-wider inline-flex items-center justify-center gap-2"
                >
                  View on GitHub ↗
                </a>
              )}
              {homepageUrl && (
                <a
                  href={homepageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl button-secondary text-xs font-mono uppercase tracking-wider inline-flex items-center justify-center gap-2"
                >
                  Live Deployment ↗
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-5 border-t border-white/10 text-xs font-mono text-zinc-400">
            <span>★ {activeRepo.stargazers_count} stars</span>
            <span>⑂ {activeRepo.forks_count} forks</span>
            <span>Updated {timeAgo(activeRepo.updated_at)}</span>
            {activeRepo.open_issues_count > 0 && <span>{activeRepo.open_issues_count} open issues</span>}
          </div>

          {visibleTopics.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {visibleTopics.map(t => (
                <span key={t} className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-[#0a0a0a] text-[#d8f53e] border border-[#d8f53e]/25">
                  {t}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Modular Markdown Content (src/content/projects/<id>.md) */}
        {projectDoc?.body && (
          <section className="blueprint-panel rounded-2xl p-6 sm:p-8">
            <MarkdownRenderer content={projectDoc.body} />
          </section>
        )}

        {relatedStudies.length > 0 && (
          <section className="pt-8 border-t border-white/10 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">More Case Studies</h2>
              <Link to="/projects" className="text-xs font-mono text-[#d8f53e] hover:text-[#e7fa7c]">
                All projects →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedStudies.map(item => (
                <Link
                  key={item.id}
                  to={`/projects/${item.id}`}
                  className="blueprint-card rounded-xl p-4 space-y-2 group"
                >
                  <span className="inline-block text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border bg-[#d8f53e]/10 text-[#d8f53e] border-[#d8f53e]/25">
                    {item.category}
                  </span>
                  <h3 className="font-bold text-sm text-white group-hover:text-[#d8f53e] transition-colors">
                    {item.title ?? humanName(item.id)}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2">{item.shortDescription}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
