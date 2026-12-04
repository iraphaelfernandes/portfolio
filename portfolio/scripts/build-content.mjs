import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const generatedFile = new URL('../src/app/content.generated.ts', import.meta.url);

function fail(message) {
  throw new Error(`Content validation failed: ${message}`);
}

function parseScalar(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    return inner ? inner.split(',').map((item) => parseScalar(item)) : [];
  }
  return trimmed;
}

function parseFrontMatter(source, filePath) {
  if (!source.startsWith('---')) {
    fail(`${filePath} must start with YAML front matter`);
  }

  const end = source.indexOf('\n---', 3);
  if (end === -1) {
    fail(`${filePath} has unclosed YAML front matter`);
  }

  const header = source.slice(3, end).trim();
  const body = source.slice(end + 4).trim();
  const result = {};
  let currentKey = null;

  for (const line of header.split('\n')) {
    if (!line.trim()) continue;

    if (/^\s+/.test(line)) {
      const trimmedLine = line.trim();
      if (trimmedLine.startsWith('- ') && currentKey) {
        result[currentKey] ??= [];
        if (!Array.isArray(result[currentKey])) result[currentKey] = [];
        result[currentKey].push(parseScalar(trimmedLine.slice(2)));
        continue;
      }
      if (!currentKey || !trimmedLine.includes(':')) continue;
      const [key, ...rest] = trimmedLine.split(':');
      result[currentKey] ??= {};
      if (Array.isArray(result[currentKey])) continue;
      result[currentKey][key.trim()] = parseScalar(rest.join(':'));
      continue;
    }

    const separator = line.indexOf(':');
    if (separator === -1) {
      fail(`${filePath} has invalid front matter line: ${line}`);
    }

    const key = line.slice(0, separator).trim();
    const rawValue = line.slice(separator + 1).trim();
    currentKey = key;
    if (rawValue) {
      result[key] = parseScalar(rawValue);
    } else {
      result[key] = {};
    }
  }

  return { frontMatter: result, body };
}

function contentFiles(language) {
  const directory = new URL(`../src/content/${language}/projects/`, import.meta.url);
  try {
    return readdirSync(directory)
      .filter((file) => file.endsWith('.md'))
      .sort()
      .map((file) => {
        const path = join(directory.pathname, file);
        const parsed = parseFrontMatter(readFileSync(path, 'utf8'), path);
        return { slug: basename(file, '.md'), filePath: path, ...parsed };
      });
  } catch (error) {
    if (error?.code === 'ENOENT') return [];
    throw error;
  }
}

function validateProject(project) {
  const prefix = `${project.filePath}`;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
    fail(`${prefix} filename must use a lowercase kebab-case slug`);
  }
  const required = ['title', 'summary', 'order', 'featured', 'tags', 'stack', 'status'];

  for (const field of required) {
    if (project.frontMatter[field] === undefined) {
      fail(`${prefix} is missing required front matter field "${field}"`);
    }
  }

  if (typeof project.frontMatter.title !== 'string' || !project.frontMatter.title.trim()) {
    fail(`${prefix} title must be a non-empty string`);
  }
  if (typeof project.frontMatter.summary !== 'string' || project.frontMatter.summary.length > 160) {
    fail(`${prefix} summary must be a string of at most 160 characters`);
  }
  if (!Number.isFinite(project.frontMatter.order)) {
    fail(`${prefix} order must be a number`);
  }
  if (typeof project.frontMatter.featured !== 'boolean') {
    fail(`${prefix} featured must be a boolean`);
  }
  if (!Array.isArray(project.frontMatter.tags) || !Array.isArray(project.frontMatter.stack)) {
    fail(`${prefix} tags and stack must be arrays`);
  }
  if (
    !project.frontMatter.tags.every((tag) => typeof tag === 'string') ||
    !project.frontMatter.stack.every((item) => typeof item === 'string')
  ) {
    fail(`${prefix} tags and stack values must be strings`);
  }
  if (!['live', 'archived', 'in-progress'].includes(project.frontMatter.status)) {
    fail(`${prefix} status must be live, archived, or in-progress`);
  }

  const links = project.frontMatter.links;
  if (links !== undefined && (typeof links !== 'object' || Array.isArray(links))) {
    fail(`${prefix} links must be a mapping`);
  }
  if (links?.repo !== undefined && typeof links.repo !== 'string') {
    fail(`${prefix} links.repo must be a string`);
  }
  if (links?.demo !== undefined && typeof links.demo !== 'string') {
    fail(`${prefix} links.demo must be a string`);
  }
  if (
    project.frontMatter.cover !== undefined &&
    (typeof project.frontMatter.cover !== 'string' ||
      !project.frontMatter.cover.startsWith('/assets/projects/'))
  ) {
    fail(`${prefix} cover must be a path under /assets/projects/`);
  }
}

const projects = { en: contentFiles('en'), fr: contentFiles('fr') };

for (const language of ['en', 'fr']) {
  for (const project of projects[language]) validateProject(project);
}

const englishSlugs = new Set(projects.en.map(({ slug }) => slug));
const frenchSlugs = new Set(projects.fr.map(({ slug }) => slug));

for (const slug of englishSlugs) {
  if (!frenchSlugs.has(slug)) fail(`Project "${slug}" exists in EN but not in FR`);
}
for (const slug of frenchSlugs) {
  if (!englishSlugs.has(slug)) fail(`Project "${slug}" exists in FR but not in EN`);
}

function normalize(project) {
  const { frontMatter, body, slug } = project;
  return {
    slug,
    title: frontMatter.title,
    summary: frontMatter.summary,
    order: frontMatter.order,
    featured: frontMatter.featured,
    tags: frontMatter.tags,
    stack: frontMatter.stack,
    links: frontMatter.links ?? {},
    cover: frontMatter.cover,
    status: frontMatter.status,
    body,
  };
}

for (const language of ['en', 'fr']) {
  projects[language].sort((a, b) => a.frontMatter.order - b.frontMatter.order);
}

const output = `export interface ProjectContent {
  slug: string;
  title: string;
  summary: string;
  order: number;
  featured: boolean;
  tags: string[];
  stack: string[];
  links: { repo?: string; demo?: string };
  cover?: string;
  status: 'live' | 'archived' | 'in-progress';
  body: string;
}

export const PROJECTS: Record<'en' | 'fr', ProjectContent[]> = ${JSON.stringify(
  {
    en: projects.en.map(normalize),
    fr: projects.fr.map(normalize),
  },
  null,
  2,
)};
`;

mkdirSync(new URL('../src/app/', import.meta.url), { recursive: true });
writeFileSync(generatedFile, output);
console.log(`Validated ${projects.en.length} EN/FR project pairs.`);
