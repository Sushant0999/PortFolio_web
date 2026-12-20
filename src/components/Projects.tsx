import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  getAllRepos,
  fetchAllReposClientWithStatus,
  displayTopics,
  type GitHubRepo,
  humanName,
} from '../lib/github';
import { getProjectDocs, type ProjectDoc } from '../lib/experienceContent';
import { type ProjectCategory } from '../data/portfolio';
import ProjectCardClient from './ProjectCardClient';

interface MergedCard {
  id: string;
  title: string;
  shortDescription: string;
  language: string | null;
  isPrivate: boolean;
  tags: string[];
  link: string | null;
  category: ProjectCategory;
  featured: boolean;
  order: number;
}

export default function Projects() {
  const snapshot = useMemo(() => getAllRepos(), []);
  const projectDocs = useMemo(() => getProjectDocs(), []);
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

  const cards = useMemo<MergedCard[]>(() => {
    const repoByLower = new Map<string, GitHubRepo>();
    for (const r of repos) {
      repoByLower.set(r.name.toLowerCase(), r);
    }

    const docByLower = new Map<string, ProjectDoc>();
    for (const d of projectDocs) {
      docByLower.set(d.id.toLowerCase(), d);
    }

    const seen = new Set<string>();
    const combined: MergedCard[] = [];

    // 1. Add all Markdown-defined projects first (merged with GitHub metadata if present)
    for (const doc of projectDocs) {
      const key = doc.id.toLowerCase();
      seen.add(key);
      const repo = repoByLower.get(key);
      const cleanTopics = repo ? displayTopics(repo.topics) : [];
      const tags = doc.tags.length > 0 ? doc.tags : cleanTopics.length > 0 ? cleanTopics : [doc.language ?? repo?.language ?? 'System'];

      combined.push({
        id: repo?.name ?? doc.id,
        title: doc.title ?? (repo ? humanName(repo.name) : humanName(doc.id)),
        shortDescription:
          doc.shortDescription ??
          repo?.description ??
          'Modular Markdown project case study.',
        language: repo?.language ?? doc.language ?? null,
        isPrivate: Boolean(repo?.private),
        tags: tags.slice(0, 4),
        link: doc.homepage ?? repo?.homepage ?? (!repo?.private ? (doc.githubUrl ?? repo?.html_url ?? null) : null),
        category: doc.category,
        featured: doc.featured,
        order: doc.order,
      });
    }

    // 2. Add any remaining `portfolio`-tagged GitHub repos that don't have a .md file yet
    for (const repo of repos) {
      const key = repo.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const cleanTopics = displayTopics(repo.topics);

      combined.push({
        id: repo.name,
        title: humanName(repo.name),
        shortDescription: repo.description ?? 'GitHub repository tagged for portfolio.',
        language: repo.language,
        isPrivate: Boolean(repo.private),
        tags: cleanTopics.length > 0 ? cleanTopics.slice(0, 4) : [repo.language ?? 'Code'],
        link: repo.private ? repo.homepage : repo.homepage || repo.html_url,
        category: 'system',
        featured: false,
        order: 999,
      });
    }

    return combined
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.order - b.order;
      })
      .slice(0, 6);
  }, [repos, projectDocs]);

  const totalCount = Math.max(repos.length, cards.length);

  return (
    <section id="projects" className="py-24 md:py-28 px-4 sm:px-6 border-t border-white/8 relative">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-2xl">
            <p className="section-eyebrow">02 // Selected Systems</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              Featured Projects
            </h2>
            <p className="text-zinc-400 text-base leading-relaxed">
              Served from modular <code className="text-[#d8f53e] font-mono text-xs px-1.5 py-0.5 rounded bg-[#121212] border border-white/10">.md</code> case studies and synced with <code className="text-[#d8f53e] font-mono text-xs px-1.5 py-0.5 rounded bg-[#121212] border border-white/10">portfolio</code>-tagged GitHub repositories.
            </p>
          </div>

          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl button-secondary text-xs font-mono uppercase tracking-wider shrink-0 self-start md:self-auto"
          >
            View all {totalCount} projects →
          </Link>
        </div>

        {cards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map(card => (
              <ProjectCardClient
                key={card.id}
                id={card.id}
                title={card.title}
                shortDescription={card.shortDescription}
                language={card.language}
                isPrivate={card.isPrivate}
                tags={card.tags}
                link={card.link}
                category={card.category}
              />
            ))}
          </div>
        ) : liveStatus === 'idle' ? (
          <div className="blueprint-panel rounded-2xl p-8 text-center text-xs font-mono text-zinc-400 animate-pulse">
            Loading projects…
          </div>
        ) : liveStatus === 'offline' ? (
          <div className="blueprint-panel rounded-2xl p-8 text-center space-y-2">
            <p className="text-sm text-zinc-300">Unable to reach GitHub API in offline mode.</p>
            <p className="text-xs text-zinc-500">Add a <code className="font-mono text-[#d8f53e]">.md</code> file under <code className="font-mono">src/content/projects/</code> or connect to hydrate live repositories.</p>
          </div>
        ) : (
          <div className="blueprint-panel rounded-2xl p-8 text-center space-y-2">
            <p className="text-sm text-zinc-300">No featured projects or <code className="text-[#d8f53e] font-mono">portfolio</code>-tagged repositories found yet.</p>
          </div>
        )}
      </div>
    </section>
  );
}
