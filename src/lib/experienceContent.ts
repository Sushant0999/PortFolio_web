import { EXPERIENCE, type ExperienceEntry, type ProjectCategory, type ProjectEnrichment } from '../data/portfolio';
import { humanName } from './github';

export interface ExperienceProject {
  id: string;
  tenure: string;
  name: string;
  layer: ProjectCategory;
  summary: string;
  impact?: string;
  tech: string[];
  order: number;
  hidden: boolean;
  body: string;
}

export interface ExperienceWithProjects extends ExperienceEntry {
  built: ExperienceProject[];
}

export interface ProjectDoc extends ProjectEnrichment {
  id: string;
  order: number;
  hidden: boolean;
  tags: string[];
  language?: string;
  homepage?: string;
  githubUrl?: string;
  body: string;
}

const experienceModules = import.meta.glob<string>('../content/experience/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const projectModules = import.meta.glob<string>('../content/projects/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const VALID_LAYERS = new Set<ProjectCategory>(['signal', 'decision', 'system', 'trust']);

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseListValue(raw: string): string[] {
  const trimmed = raw.trim();
  const inner =
    trimmed.startsWith('[') && trimmed.endsWith(']')
      ? trimmed.slice(1, -1)
      : trimmed;
  return inner
    .split(',')
    .map(item => stripQuotes(item))
    .filter(Boolean);
}

function extractFallbackSummary(body: string): string {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('```') || trimmed.startsWith('---')) {
      continue;
    }
    return trimmed.replace(/\*\*/g, '');
  }
  return '';
}

function splitFrontmatter(raw: string): { meta: Record<string, string | string[]>; body: string } {
  const normalized = raw.replace(/\r\n/g, '\n');
  let metaRaw = '';
  let body = normalized;

  if (normalized.startsWith('---\n')) {
    const closingIdx = normalized.indexOf('\n---\n', 4);
    if (closingIdx !== -1) {
      metaRaw = normalized.slice(4, closingIdx);
      body = normalized.slice(closingIdx + 5).trimStart();
    }
  }

  const meta: Record<string, string | string[]> = {};
  let activeListKey: string | null = null;

  for (const line of metaRaw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (trimmed.startsWith('- ') && activeListKey) {
      const existing = Array.isArray(meta[activeListKey]) ? (meta[activeListKey] as string[]) : [];
      existing.push(stripQuotes(trimmed.slice(2)));
      meta[activeListKey] = existing;
      continue;
    }

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim().toLowerCase();
    const val = trimmed.slice(colonIdx + 1).trim();
    activeListKey = null;

    if (!val) {
      meta[key] = [];
      activeListKey = key;
    } else if (key === 'tech' || key === 'tags') {
      meta[key] = parseListValue(val);
    } else {
      meta[key] = stripQuotes(val);
    }
  }

  return { meta, body };
}

function parseLayer(value: string | string[] | undefined): ProjectCategory {
  const rawLayer = typeof value === 'string' ? value.toLowerCase() : 'system';
  return VALID_LAYERS.has(rawLayer as ProjectCategory)
    ? (rawLayer as ProjectCategory)
    : 'system';
}

function parseExperienceMarkdown(slug: string, raw: string): ExperienceProject {
  const { meta, body } = splitFrontmatter(raw);
  const parsedOrder = typeof meta.order === 'string' ? Number(meta.order) : NaN;

  return {
    id: slug,
    tenure: typeof meta.tenure === 'string' ? meta.tenure : '',
    name: typeof meta.name === 'string' && meta.name ? meta.name : humanName(slug),
    layer: parseLayer(meta.layer),
    summary:
      typeof meta.summary === 'string' && meta.summary
        ? meta.summary
        : extractFallbackSummary(body),
    impact: typeof meta.impact === 'string' && meta.impact ? meta.impact : undefined,
    tech: Array.isArray(meta.tech) ? meta.tech : [],
    order: Number.isFinite(parsedOrder) ? parsedOrder : 999,
    hidden: meta.hidden === 'true',
    body,
  };
}

function parseProjectMarkdown(slug: string, raw: string): ProjectDoc {
  const { meta, body } = splitFrontmatter(raw);
  const category = parseLayer(meta.category ?? meta.layer);
  const parsedOrder = typeof meta.order === 'string' ? Number(meta.order) : NaN;
  const rawTags = Array.isArray(meta.tags)
    ? meta.tags
    : Array.isArray(meta.tech)
      ? meta.tech
      : [];

  return {
    id: slug,
    title: typeof meta.title === 'string' && meta.title ? meta.title : undefined,
    shortDescription:
      typeof meta.shortdescription === 'string' && meta.shortdescription
        ? meta.shortdescription
        : typeof meta.summary === 'string' && meta.summary
          ? meta.summary
          : extractFallbackSummary(body) || undefined,
    category,
    featured: meta.featured === 'true',
    order: Number.isFinite(parsedOrder) ? parsedOrder : 999,
    hidden: meta.hidden === 'true',
    tags: rawTags,
    language: typeof meta.language === 'string' && meta.language ? meta.language : undefined,
    homepage:
      typeof meta.homepage === 'string' && meta.homepage
        ? meta.homepage
        : typeof meta.live === 'string' && meta.live
          ? meta.live
          : undefined,
    githubUrl: typeof meta.github === 'string' && meta.github ? meta.github : undefined,
    body,
  };
}

function buildExperienceDocs(): ExperienceProject[] {
  const docs: ExperienceProject[] = [];
  for (const [filePath, raw] of Object.entries(experienceModules)) {
    const fileName = filePath.split('/').pop() ?? '';
    if (!fileName || fileName.toLowerCase() === 'readme.md' || fileName.startsWith('_')) {
      continue;
    }
    const slug = fileName.replace(/\.md$/i, '');
    docs.push(parseExperienceMarkdown(slug, raw));
  }
  return docs.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

function buildProjectDocs(): ProjectDoc[] {
  const docs: ProjectDoc[] = [];
  for (const [filePath, raw] of Object.entries(projectModules)) {
    const fileName = filePath.split('/').pop() ?? '';
    if (!fileName || fileName.toLowerCase() === 'readme.md' || fileName.startsWith('_')) {
      continue;
    }
    const slug = fileName.replace(/\.md$/i, '');
    const doc = parseProjectMarkdown(slug, raw);
    if (!doc.hidden) {
      docs.push(doc);
    }
  }
  return docs.sort((a, b) => a.order - b.order || (a.title ?? a.id).localeCompare(b.title ?? b.id));
}

const EXPERIENCE_DOCS = buildExperienceDocs();
const EXPERIENCE_DOC_MAP: Record<string, ExperienceProject> = Object.fromEntries(
  EXPERIENCE_DOCS.map(doc => [doc.id, doc])
);
const PROJECT_DOC_LIST = buildProjectDocs();
const PROJECT_DOC_MAP: Record<string, ProjectDoc> = Object.fromEntries(
  PROJECT_DOC_LIST.map(doc => [doc.id, doc])
);
const PROJECT_DOC_LOWER_MAP: Record<string, ProjectDoc> = Object.fromEntries(
  PROJECT_DOC_LIST.map(doc => [doc.id.toLowerCase(), doc])
);

/** Return all visible modular projects grouped into their matching tenures. */
export function getExperienceWithProjects(): ExperienceWithProjects[] {
  return EXPERIENCE.map(entry => ({
    ...entry,
    built: EXPERIENCE_DOCS.filter(doc => !doc.hidden && doc.tenure === entry.id),
  })).filter(entry => entry.built.length > 0);
}

/** Return stripped Markdown body for a work experience project id. */
export function getExperienceMarkdown(id: string): string | null {
  return EXPERIENCE_DOC_MAP[id]?.body ?? null;
}

/** Return all visible Markdown project docs ordered by frontmatter `order`. */
export function getProjectDocs(): ProjectDoc[] {
  return PROJECT_DOC_LIST;
}

/** Look up a modular project doc by id (exact or case-insensitive). */
export function getProjectDoc(id: string): ProjectDoc | null {
  return PROJECT_DOC_MAP[id] ?? PROJECT_DOC_LOWER_MAP[id.toLowerCase()] ?? null;
}

/** Return optional modular Markdown enrichments keyed by GitHub repository name. */
export function getProjectEnrichments(): Record<string, ProjectEnrichment> {
  return PROJECT_DOC_MAP;
}

/** Return optional stripped Markdown body for a GitHub project id (src/content/projects/<id>.md). */
export function getProjectMarkdown(id: string): string | null {
  return getProjectDoc(id)?.body ?? null;
}
