import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { type GitHubRepo, displayTopics, timeAgo, humanName } from '../lib/github';
import { type ProjectEnrichment, type ProjectCategory } from '../data/portfolio';

interface Props {
  repos: GitHubRepo[];
  enrichments: Record<string, ProjectEnrichment>;
}

type LayerFilter = 'all' | ProjectCategory;
type SortOption = 'updated' | 'stars' | 'name';

export default function ProjectExplorer({ repos, enrichments }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialLayer = (searchParams.get('layer') as LayerFilter) || 'all';
  const validLayer: LayerFilter = ['all', 'signal', 'decision', 'system', 'trust'].includes(initialLayer)
    ? initialLayer
    : 'all';

  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [layer, setLayer] = useState<LayerFilter>(validLayer);
  const [language, setLanguage] = useState<string>(searchParams.get('lang') ?? 'all');
  const [sortBy, setSortBy] = useState<SortOption>(
    ['updated', 'stars', 'name'].includes(searchParams.get('sort') ?? '')
      ? (searchParams.get('sort') as SortOption)
      : 'updated'
  );
  const [curatedOnly, setCuratedOnly] = useState(searchParams.get('curated') === '1');

  useEffect(() => {
    const next = new URLSearchParams();
    if (search.trim()) next.set('q', search.trim());
    if (layer !== 'all') next.set('layer', layer);
    if (language !== 'all') next.set('lang', language);
    if (sortBy !== 'updated') next.set('sort', sortBy);
    if (curatedOnly) next.set('curated', '1');
    setSearchParams(next, { replace: true });
  }, [search, layer, language, sortBy, curatedOnly, setSearchParams]);

  const availableLanguages = useMemo(() => {
    const langs = new Set<string>();
    repos.forEach(r => {
      if (r.language) langs.add(r.language);
    });
    return Array.from(langs).sort();
  }, [repos]);

  const filteredRepos = useMemo(() => {
    const q = search.trim().toLowerCase();

    const matched = repos.filter(repo => {
      const enrichment = enrichments[repo.name];

      if (curatedOnly && !enrichment) return false;

      if (layer !== 'all') {
        if (!enrichment || enrichment.category !== layer) return false;
      }

      if (language !== 'all') {
        if (repo.language?.toLowerCase() !== language.toLowerCase()) return false;
      }

      if (q) {
        const titleMatch =
          repo.name.toLowerCase().includes(q) ||
          humanName(repo.name).toLowerCase().includes(q) ||
          (enrichment?.title && enrichment.title.toLowerCase().includes(q));

        const descMatch =
          (repo.description ?? '').toLowerCase().includes(q) ||
          (enrichment?.shortDescription ?? '').toLowerCase().includes(q);

        const topicMatch = displayTopics(repo.topics).some(t => t.toLowerCase().includes(q));
        const langMatch = (repo.language ?? '').toLowerCase().includes(q);

        if (!titleMatch && !descMatch && !topicMatch && !langMatch) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'stars') {
        return b.stargazers_count - a.stargazers_count ||
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
      if (sortBy === 'name') {
        const nameA = enrichments[a.name]?.title ?? humanName(a.name);
        const nameB = enrichments[b.name]?.title ?? humanName(b.name);
        return nameA.localeCompare(nameB);
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [repos, enrichments, search, layer, language, sortBy, curatedOnly]);

  const resetFilters = () => {
    setSearch('');
    setLayer('all');
    setLanguage('all');
    setSortBy('updated');
    setCuratedOnly(false);
  };

  const hasActiveFilters = Boolean(search.trim() || layer !== 'all' || language !== 'all' || curatedOnly || sortBy !== 'updated');

  return (
    <div className="space-y-6">
      {/* Search & Filter Console */}
      <div className="blueprint-panel p-5 sm:p-6 rounded-2xl space-y-5">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search repositories by name, technology (Spring Boot, Kafka, Go, Python), or topic..."
            className="w-full pl-11 pr-10 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-[#d8f53e]/60 transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-zinc-400 hover:text-[#d8f53e] transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest mr-1.5">
              Layer:
            </span>
            {(['all', 'signal', 'decision', 'system', 'trust'] as const).map(cat => {
              const active = layer === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setLayer(cat)}
                  className={`text-[11px] font-mono uppercase tracking-wider px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#d8f53e] text-[#0a0a0a] border-[#d8f53e] font-bold'
                      : 'bg-[#0a0a0a] text-zinc-400 border-white/10 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat === 'all' ? 'All' : cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by language"
              value={language}
              onChange={e => setLanguage(e.target.value)}
              className="bg-[#0a0a0a] text-zinc-300 text-xs font-mono border border-white/10 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#d8f53e]/60"
            >
              <option value="all">All Languages</option>
              {availableLanguages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>

            <select
              aria-label="Sort repositories"
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              className="bg-[#0a0a0a] text-zinc-300 text-xs font-mono border border-white/10 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#d8f53e]/60"
            >
              <option value="updated">Sort: Recently Updated</option>
              <option value="stars">Sort: Most Stars</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>

            <button
              type="button"
              onClick={() => setCuratedOnly(prev => !prev)}
              className={`text-xs font-mono px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                curatedOnly
                  ? 'bg-[#d8f53e]/15 text-[#d8f53e] border-[#d8f53e]/45 font-bold'
                  : 'bg-[#0a0a0a] text-zinc-400 border-white/10 hover:border-white/25 hover:text-white'
              }`}
            >
              Case Studies Only {curatedOnly ? '✓' : ''}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-mono text-zinc-400 hover:text-[#d8f53e] transition-colors underline ml-1 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-400 font-mono pt-3 border-t border-white/8">
          <span>
            Showing <strong className="text-white">{filteredRepos.length}</strong> of {repos.length} repositories
          </span>
          {hasActiveFilters && <span className="text-[#d8f53e]">Filtered view</span>}
        </div>
      </div>

      {/* Repository Grid */}
      {filteredRepos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRepos.map(repo => {
            const enrichment = enrichments[repo.name];
            const isEnriched = Boolean(enrichment);
            const dest = repo.homepage || repo.html_url;
            const visibleTopics = displayTopics(repo.topics);

            const cardInner = (
              <>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#d8f53e]" />
                    <span className="text-xs font-mono text-zinc-400 truncate">
                      {repo.language ?? 'Repository'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {repo.private && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider bg-[#18181b] text-zinc-300 border-white/15">
                        Private
                      </span>
                    )}
                    {isEnriched && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider bg-[#d8f53e]/10 text-[#d8f53e] border-[#d8f53e]/25">
                        {enrichment.category}
                      </span>
                    )}
                    <span className="text-[10px] text-zinc-500 font-mono">{timeAgo(repo.updated_at)}</span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-white mb-2 group-hover:text-[#d8f53e] transition-colors leading-snug">
                  {enrichment?.title ?? humanName(repo.name)}
                </h3>

                <p className="text-zinc-400 text-xs leading-relaxed mb-4 line-clamp-2 flex-1">
                  {enrichment?.shortDescription ?? repo.description ?? 'No description provided.'}
                </p>

                {visibleTopics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {visibleTopics.slice(0, 4).map(t => (
                      <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0a0a0a] text-zinc-400 border border-white/8">
                        {t}
                      </span>
                    ))}
                    {visibleTopics.length > 4 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0a0a0a] text-zinc-500">
                        +{visibleTopics.length - 4}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-white/8">
                  <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
                    <span>★ {repo.stargazers_count}</span>
                    <span>⑂ {repo.forks_count}</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#d8f53e] group-hover:text-[#e7fa7c] transition-colors">
                    {isEnriched ? 'Case study →' : repo.homepage ? 'Live site ↗' : repo.private ? 'Details →' : 'GitHub ↗'}
                  </span>
                </div>
              </>
            );

            const cardClass =
              'group flex flex-col p-5 rounded-2xl blueprint-card border border-white/10 hover:border-[#d8f53e]/50';

            if (isEnriched || (repo.private && !repo.homepage)) {
              return (
                <Link key={repo.id || repo.name} to={`/projects/${repo.name}`} className={cardClass}>
                  {cardInner}
                </Link>
              );
            }

            return (
              <a
                key={repo.id || repo.name}
                href={dest}
                target="_blank"
                rel="noopener noreferrer"
                className={cardClass}
              >
                {cardInner}
              </a>
            );
          })}
        </div>
      ) : (
        <div className="blueprint-panel p-12 rounded-2xl text-center space-y-4">
          <p className="text-zinc-300 text-base">No repositories match your current filter criteria.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-xl button-primary text-xs font-mono uppercase tracking-wider cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
