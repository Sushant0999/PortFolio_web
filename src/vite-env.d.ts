/// <reference types="vite/client" />

declare module 'virtual:github-repos' {
  import type { GitHubRepo } from './lib/github';
  export const githubRepos: GitHubRepo[];
}
