import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  getAllRepos,
  fetchAllReposClientWithStatus,
  displayTopics,
  type GitHubRepo,
  humanName,
} from '../lib/github';
import { PROFILE, type ProjectEnrichment } from '../data/portfolio';
import { getProjectDocs, getProjectEnrichments } from '../lib/experienceContent';
import { usePageMeta } from '../lib/usePageMeta';
import ProjectExplorer from '../components/ProjectExplorer';

interface MergedProject {
  repo: GitHubRepo;
  enrichment: ProjectEnrichment;
}

export default function ProjectsPage() {
  usePageMeta(
    'Projects & Systems',
    'Modular Markdown case studies and dynamic GitHub systems built by Sushant Raj.'
  );

  const snapshot = useMemo(() => getAllRepos(), []);
  const projectDocs = useMemo(() => getProjectDocs(), []);
  const enrichments = useMemo(() => getProjectEnrichments(), []);
  const [repos, setRepos] = useState<GitHubRepo[]>(snapshot);
  const [liveStatus, setLiveStatus] = useState<'idle' | 'ok' | 'offline'>(
    snapshot.length > 0 ? 'ok' : 'idle'
  );

  useEffect(() => {
    if (snapshot.length > 0) return;
    let active = true;
    fetchAllReposClientWithStatus().then(({ ok, repos: live }) => {
      if (!active) return;
      if (ok) {
        setRepos(live);
        setLiveStatus('ok');
      } else {
        setLiveStatus('offline');
      }
    });
    return () => { active = false; };
  }, [snapshot.length]);

  // Merge GitHub repos with any standalone Markdown project docs
  const effectiveRepos = useMemo(() => {
    const map = new Map<string, GitHubRepo>();
    for (const r of repos) {
      map.set(r.name.toLowerCase(), r);
    }
    for (const doc of projectDocs) {
      const key = doc.id.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          id: 0,
          name: doc.id,
          full_name: `Sushant0999/${doc.id}`,
          html_url: doc.githubUrl ?? `https://github.com/Sushant0999/${doc.id}`,
          description: doc.shortDescription ?? null,
          homepage: doc.homepage ?? null,
          fork: false,
          archived: false,
          private: false,
          topics: doc.tags,
          language: doc.language ?? null,
          stargazers_count: 0,
          forks_count: 0,
          watchers_count: 0,
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          open_issues_count: 0,
          size: 0,
          license: null,
          default_branch: 'main',
        });
      }
    }
    return Array.from(map.values());
  }, [repos, projectDocs]);

  const featured: MergedProject[] = useMemo(() => {
    const out: MergedProject[] = [];
    for (const repo of effectiveRepos) {
      const e = enrichments[repo.name] ?? enrichments[repo.name.toLowerCase()];
      if (e?.featured) out.push({ repo, enrichment: e });
    }
    return out;
  }, [effectiveRepos, enrichments]);

  const curatedCount = effectiveRepos.filter(
    r => Boolean(enrichments[r.name] ?? enrichments[r.name.toLowerCase()])
  ).length;
  const totalStars = effectiveRepos.reduce((s, r) => s + r.stargazers_count, 0);

  const topLanguages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of effectiveRepos) {
      if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [effectiveRepos]);

  return (
    <main className="py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-20">
        <header className="space-y-8">
          <div className="space-y-3 max-w-3xl">
            <p className="section-eyebrow">Projects &amp; Case Studies</p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white">
              Systems &amp; Repositories
            </h1>
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed">
              Served from modular <code className="text-[#d8f53e] font-mono text-sm px-1.5 py-0.5 rounded bg-[#121212] border border-white/10">.md</code> case studies and synced with <code className="text-[#d8f53e] font-mono text-sm px-1.5 py-0.5 rounded bg-[#121212] border border-white/10">portfolio</code>-tagged GitHub repositories.
            </p>
          </div>

          <div className="blueprint-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-wrap gap-6 text-xs font-mono">
              <div>
                <p className="text-zinc-500 uppercase tracking-wider text-[10px]">Case Studies</p>
                <p className="text-lg font-bold text-white mt-0.5">{curatedCount}</p>
              </div>
              <div>
                <p className="text-zinc-500 uppercase tracking-wider text-[10px]">Repositories</p>
                <p className="text-lg font-bold text-[#d8f53e] mt-0.5">{effectiveRepos.length}</p>
              </div>
              <div>
                <p className="text-zinc-500 uppercase tracking-wider text-[10px]">Total Stars</p>
                <p className="text-lg font-bold text-[#d8f53e] mt-0.5">{totalStars}</p>
              </div>
            </div>

            {topLanguages.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                  Top Stacks:
                </span>
                {topLanguages.map(([lang, count]) => (
                  <span
                    key={lang}
                    className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg bg-[#0a0a0a] border border-white/10 text-zinc-300"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#d8f53e]" />
                    {lang}
                    <span className="text-zinc-500">{count}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        {featured.length > 0 && (
          <section className="space-y-8">
            <div className="space-y-2">
              <p className="section-eyebrow">01 // Featured Spotlights</p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Highlighted Case Studies
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featured.map(({ repo, enrichment }) => (
                <Link
                  key={repo.name}
                  to={`/projects/${repo.name}`}
                  className="group blueprint-card rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded border bg-[#d8f53e]/10 text-[#d8f53e] border-[#d8f53e]/25">
                        {enrichment.category} layer
                      </span>
                      <span className="text-[11px] font-mono text-zinc-400">
                        {repo.language ?? 'Architecture'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-white group-hover:text-[#d8f53e] transition-colors">
                        {enrichment.title ?? humanName(repo.name)}
                      </h3>
                      <p className="text-sm text-zinc-400 leading-relaxed">
                        {enrichment.shortDescription ?? repo.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/8 text-xs font-mono">
                    <span className="text-zinc-500">
                      {displayTopics(repo.topics).slice(0, 3).join(' · ') || 'System Architecture'}
                    </span>
                    <span className="text-[#d8f53e] group-hover:text-[#e7fa7c]">Read case study →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="section-eyebrow">02 // Repository Explorer</p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                All Repositories
              </h2>
              <p className="text-zinc-400 text-sm">
                Filter by architectural layer, stack, or keyword. Case studies link to full technical breakdowns.
              </p>
            </div>
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-zinc-300 hover:text-[#d8f53e] transition-colors shrink-0"
            >
              github.com/Sushant0999 ↗
            </a>
          </div>

          {effectiveRepos.length > 0 ? (
            <ProjectExplorer repos={effectiveRepos} enrichments={enrichments} />
          ) : liveStatus === 'idle' ? (
            <div className="blueprint-panel p-10 rounded-2xl text-center text-xs font-mono text-zinc-400 animate-pulse">
              Loading portfolio-tagged repositories from GitHub…
            </div>
          ) : liveStatus === 'offline' ? (
            <div className="blueprint-panel p-10 rounded-2xl text-center space-y-2">
              <p className="text-sm text-zinc-200">Unable to reach GitHub API in offline mode.</p>
              <p className="text-xs text-zinc-500">
                Add <code className="font-mono text-[#d8f53e]">.md</code> files under <code className="font-mono">src/content/projects/</code> or connect to hydrate live repositories.
              </p>
            </div>
          ) : (
            <div className="blueprint-panel p-10 rounded-2xl text-center space-y-2">
              <p className="text-sm text-zinc-200">
                No repositories tagged with <code className="text-[#d8f53e] font-mono">portfolio</code> found yet.
              </p>
              <p className="text-xs text-zinc-500">
                Add the <code className="font-mono text-[#d8f53e]">portfolio</code> topic in a GitHub repository&apos;s Topics settings to include it here.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
