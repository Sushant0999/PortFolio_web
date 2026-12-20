// ─────────────────────────────────────────────────────────────────────────────
// lib/github.ts — GitHub as Single Source of Truth
// Build-time snapshot via virtual:github-repos (uses GITHUB_TOKEN in CI)
// plus client-side helpers and fallback for newly pushed repos.
// ─────────────────────────────────────────────────────────────────────────────

import { githubRepos } from 'virtual:github-repos';

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  fork: boolean;
  archived: boolean;
  private?: boolean;
  topics: string[];
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  updated_at: string;
  created_at: string;
  open_issues_count: number;
  size: number;
  license: { name: string } | null;
  default_branch: string;
}

export interface MappedRepo {
  name: string;
  displayName: string;
  description: string;
  url: string;
  homepage?: string | null;
  isPrivate?: boolean;
  stars: number;
  updatedAt: string;
  language: string | null;
  features: string[];
}

// ─── Fetch helpers ────────────────────────────────────────────────────────────

const GITHUB_USER = 'Sushant0999';
const EXCLUDED_NAMES = new Set(['PortFolio_web', 'Sushant0999', 'portfolio']);
export const PORTFOLIO_TOPIC = 'portfolio';

/** Return true if the repository carries the `portfolio` GitHub topic. */
export function hasPortfolioTopic(repo: Pick<GitHubRepo, 'topics'>): boolean {
  return Array.isArray(repo.topics) && repo.topics.some(t => t.toLowerCase() === PORTFOLIO_TOPIC);
}

/** Return repository topics excluding the selection control tag (`portfolio`). */
export function displayTopics(topics?: string[]): string[] {
  return Array.isArray(topics)
    ? topics.filter(t => t.toLowerCase() !== PORTFOLIO_TOPIC)
    : [];
}

/** Return build-time GitHub repos snapshot tagged with `portfolio` (sorted by stars then recency). */
export function getAllRepos(): GitHubRepo[] {
  if (!Array.isArray(githubRepos)) return [];
  return githubRepos.filter(hasPortfolioTopic);
}

/** Find a `portfolio`-tagged repo in the build-time snapshot, or fetch live from GitHub if missing. */
export async function getRepo(name: string): Promise<GitHubRepo | null> {
  const cached = getAllRepos().find(r => r.name === name);
  if (cached) return cached;

  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_USER}/${name}`, {
      headers: { Accept: 'application/vnd.github.v3+json' },
    });
    if (!res.ok) return null;
    const repo: GitHubRepo = await res.json();
    return hasPortfolioTopic(repo) ? repo : null;
  } catch {
    return null;
  }
}

export interface ClientRepoFetchResult {
  ok: boolean;
  repos: GitHubRepo[];
}

/** Fetch live public repos tagged with `portfolio` on the client, indicating whether GitHub responded. */
export async function fetchAllReposClientWithStatus(): Promise<ClientRepoFetchResult> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated&direction=desc`,
      { headers: { Accept: 'application/vnd.github.v3+json' } }
    );
    if (!res.ok) return { ok: false, repos: [] };
    const raw = await res.json();
    if (!Array.isArray(raw)) return { ok: false, repos: [] };
    const filtered = raw
      .filter(
        (r: GitHubRepo) =>
          !r.fork && !r.archived && !EXCLUDED_NAMES.has(r.name) && hasPortfolioTopic(r)
      )
      .sort(
        (a: GitHubRepo, b: GitHubRepo) =>
          b.stargazers_count - a.stargazers_count ||
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    return { ok: true, repos: filtered };
  } catch {
    return { ok: false, repos: [] };
  }
}

/** Fetch live public repos tagged with `portfolio` on the client. */
export async function fetchAllReposClient(): Promise<GitHubRepo[]> {
  const { repos } = await fetchAllReposClientWithStatus();
  return repos;
}

// ─── Display helpers ──────────────────────────────────────────────────────────

export const LANG_COLORS: Record<string, string> = {
  Java: '#f89820', TypeScript: '#3178c6', JavaScript: '#f7df1e',
  Python: '#3776ab', Go: '#00add8', Dart: '#0175c2',
  HTML: '#e34c26', CSS: '#563d7c', Kotlin: '#7f52ff',
  'C++': '#f34b7d', C: '#555555', Shell: '#89e051', Rust: '#dea584',
  Scala: '#dc322f', Ruby: '#701516', Swift: '#fa7343',
};

export function langColor(lang: string | null): string {
  return lang ? (LANG_COLORS[lang] ?? '#94a3b8') : '#94a3b8';
}

export function timeAgo(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function humanName(name: string): string {
  return name
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

// ─── Legacy helpers (used by TechUniverse, SystemFlow, etc.) ─────────────────

export const TECH_KEYWORDS: Record<string, string[]> = {
  'spring-boot':  ['spring', 'springboot', 'spring-boot', 'spring_boot', 'spring-mvc', 'springboot3', 'spring-security'],
  'spring-cloud': ['spring-cloud', 'spring cloud', 'eureka', 'spring-eureka', 'feign', 'feign-client', 'api gateway'],
  'spring-batch': ['spring-batch', 'spring batch'],
  'resilience4j': ['resilience4j', 'spring retry', 'spring-retry', 'circuit breaker'],
  'java':         ['java', 'java-17', 'java17', 'java-8', 'java-design-patterns', 'jdbc', 'logback'],
  'kafka':        ['kafka'],
  'rabbitmq':     ['rabbitmq', 'rabbit-mq', 'amqp'],
  'redis':        ['redis', 'redis-cache'],
  'postgresql':   ['postgre', 'postgresql', 'postgres'],
  'mysql':        ['mysql'],
  'react':        ['react', 'reactjs', 'react-router'],
  'nextjs':       ['nextjs', 'next.js', '\\bnext\\b'],
  'typescript':   ['typescript', '\\bts\\b'],
  'flutter':      ['flutter', 'dart', 'flutter-firebase', 'flutter-examples', 'flutter-firestore'],
  'python':       ['python', 'django', 'flask', 'fastapi', 'mlops', 'machine-learning', 'pandas', 'numpy', 'tensorflow'],
  'go':           ['golang', '\\bgo\\b', 'local-tunnel'],
  'cpp':          ['c\\+\\+', '\\bcpp\\b'],
  'docker':       ['docker', 'container', 'microservices'],
  'jenkins':      ['jenkins', 'ci/cd', 'cicd'],
  'kubernetes':   ['kubernetes', '\\bk8s\\b'],
  'gcp':          ['\\bgcp\\b', 'google cloud', 'google-cloud'],
};

const FEATURE_MAP: [string, string][] = [
  ['kafka',             'Async messaging'],
  ['rabbitmq',          'RabbitMQ broker'],
  ['redis',             'Redis caching'],
  ['redis-cache',       'Redis caching'],
  ['microservices',     'Microservices'],
  ['grpc',              'gRPC transport'],
  ['spring-security',   'Spring Security'],
  ['sso-authentication','OAuth / SSO'],
  ['rest-api',          'REST API'],
  ['docker',            'Containerized'],
  ['spring-eureka',     'Service discovery'],
  ['feign-client',      'Feign client'],
  ['flutter-firebase',  'Firebase'],
  ['stream-api',        'Java Stream API'],
  ['java-8',            'Java 8 features'],
];

function matchesKeyword(hay: string, keyword: string): boolean {
  if (keyword.startsWith('\\b') || keyword.includes('\\+')) {
    return new RegExp(keyword, 'i').test(hay);
  }
  return hay.includes(keyword);
}

/** Map arbitrary text + optional language/tags to matching technology node IDs. */
export function mapTextToTechs(text: string): string[] {
  const hay = text.toLowerCase();
  return Object.entries(TECH_KEYWORDS)
    .filter(([, keywords]) => keywords.some(k => matchesKeyword(hay, k)))
    .map(([tech]) => tech);
}

export function mapRepoToTechs(repo: GitHubRepo): string[] {
  const topics = displayTopics(repo.topics).join(' ');
  return mapTextToTechs(`${repo.name} ${repo.description ?? ''} ${repo.language ?? ''} ${topics}`);
}

export function filterRepos(repos: GitHubRepo[]): GitHubRepo[] {
  if (!Array.isArray(repos)) return [];
  const JUNK = ['TTTT', 'test', 'dummy'];
  return repos.filter(r =>
    !r.fork &&
    !r.archived &&
    !EXCLUDED_NAMES.has(r.name) &&
    hasPortfolioTopic(r) &&
    (!r.description || !JUNK.some(j => r.description!.toLowerCase().startsWith(j)))
  );
}

export function repoToMapped(repo: GitHubRepo): MappedRepo {
  const topics = displayTopics(repo.topics);
  const features = FEATURE_MAP
    .filter(([topic]) => topics.includes(topic))
    .map(([, label]) => label);
  const unique = [...new Set(features)].slice(0, 3);
  if (unique.length === 0 && repo.language) unique.push(repo.language);
  return {
    name: repo.name,
    displayName: humanName(repo.name),
    description: repo.description || 'Public GitHub repository tagged for portfolio.',
    url: repo.html_url,
    homepage: repo.homepage,
    isPrivate: Boolean(repo.private),
    stars: repo.stargazers_count,
    updatedAt: repo.updated_at,
    language: repo.language,
    features: unique,
  };
}
