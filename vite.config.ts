import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const GITHUB_USER = 'Sushant0999';
const EXCLUDED_NAMES = new Set(['PortFolio_web', 'Sushant0999', 'portfolio']);
const PORTFOLIO_TOPIC = 'portfolio';

interface RawGitHubRepo {
  fork: boolean;
  archived: boolean;
  private?: boolean;
  name: string;
  topics?: string[];
  stargazers_count: number;
  updated_at: string;
}

function hasPortfolioTopic(repo: RawGitHubRepo): boolean {
  return Array.isArray(repo.topics) && repo.topics.some(t => t.toLowerCase() === PORTFOLIO_TOPIC);
}

async function fetchPaginatedRepos(
  baseUrl: string,
  headers: Record<string, string>
): Promise<{ ok: boolean; status: number; repos: RawGitHubRepo[] }> {
  const collected: RawGitHubRepo[] = [];
  for (let page = 1; page <= 5; page++) {
    const sep = baseUrl.includes('?') ? '&' : '?';
    const res = await fetch(`${baseUrl}${sep}per_page=100&page=${page}`, { headers });
    if (!res.ok) {
      return { ok: false, status: res.status, repos: [] };
    }
    const raw = await res.json();
    if (!Array.isArray(raw)) {
      return { ok: false, status: res.status, repos: [] };
    }
    collected.push(...raw);
    if (raw.length < 100) break;
  }
  return { ok: true, status: 200, repos: collected };
}

async function fetchGitHubReposAtBuild(): Promise<RawGitHubRepo[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'PortFolio_web-Vite-Build',
  };
  const pat = process.env.PORTFOLIO_GH_TOKEN || process.env.GH_TOKEN;
  const fallbackToken = process.env.GITHUB_TOKEN;
  const token = pat || fallbackToken;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    let result: { ok: boolean; status: number; repos: RawGitHubRepo[] } | null = null;

    // When a token is provided, try /user/repos first so private `portfolio`-tagged repos are included.
    if (token) {
      result = await fetchPaginatedRepos(
        'https://api.github.com/user/repos?sort=updated&direction=desc&affiliation=owner&visibility=all',
        headers
      );
      if (!result.ok) {
        console.warn(
          `[github-repos] /user/repos responded with ${result.status}; falling back to public /users/${GITHUB_USER}/repos.`
        );
        result = null;
      }
    }

    if (!result) {
      result = await fetchPaginatedRepos(
        `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&direction=desc`,
        headers
      );
    }

    if (!result.ok) {
      console.warn(`[github-repos] GitHub API responded with ${result.status}; using fallback data.`);
      return [];
    }

    return result.repos
      .filter(
        (r: RawGitHubRepo) =>
          !r.fork && !r.archived && !EXCLUDED_NAMES.has(r.name) && hasPortfolioTopic(r)
      )
      .sort(
        (a: RawGitHubRepo, b: RawGitHubRepo) =>
          b.stargazers_count - a.stargazers_count ||
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
  } catch (err) {
    console.warn('[github-repos] Failed to fetch GitHub repos at build time; using fallback data.', err);
    return [];
  }
}

function githubReposPlugin(): Plugin {
  const virtualModuleId = 'virtual:github-repos';
  const resolvedVirtualModuleId = `\0${virtualModuleId}`;
  let cachedPromise: Promise<RawGitHubRepo[]> | null = null;

  return {
    name: 'github-repos-snapshot',
    resolveId(id) {
      if (id === virtualModuleId) return resolvedVirtualModuleId;
    },
    async load(id) {
      if (id !== resolvedVirtualModuleId) return;
      if (!cachedPromise) {
        cachedPromise = fetchGitHubReposAtBuild();
      }
      const repos = await cachedPromise;
      return `export const githubRepos = ${JSON.stringify(repos)};`;
    },
  };
}

function devBaseRedirectPlugin(base: string): Plugin {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const trimmedBase = normalizedBase.replace(/\/$/, '');

  return {
    name: 'dev-base-redirect',
    configureServer(server) {
      if (!trimmedBase) return;
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url ?? '/';
        const [pathname, search = ''] = rawUrl.split('?');
        const query = search ? `?${search}` : '';

        if (pathname === '/' || pathname === trimmedBase) {
          res.writeHead(302, { Location: `${normalizedBase}${query}` });
          res.end();
          return;
        }

        if (
          !pathname.startsWith(normalizedBase) &&
          !pathname.startsWith('/@') &&
          !pathname.startsWith('/__') &&
          !pathname.includes('.')
        ) {
          res.writeHead(302, { Location: `${trimmedBase}${pathname}${query}` });
          res.end();
          return;
        }

        next();
      });
    },
  };
}

const BASE_PATH = process.env.VITE_BASE_PATH ?? '/PortFolio_web/';

export default defineConfig({
  base: BASE_PATH,
  plugins: [react(), tailwindcss(), githubReposPlugin(), devBaseRedirectPlugin(BASE_PATH)],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
