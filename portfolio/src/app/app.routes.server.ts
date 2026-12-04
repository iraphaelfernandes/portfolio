import { RenderMode, ServerRoute } from '@angular/ssr';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

function projectParams(language: 'en' | 'fr'): Record<string, string>[] {
  const directory = join(process.cwd(), 'src', 'content', language, 'projects');
  return readdirSync(directory)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const slug = file.slice(0, -3);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error(`Invalid project slug in ${language}: ${slug}`);
      }
      return { lang: language, slug };
    });
}

export const serverRoutes: ServerRoute[] = [
  {
    path: ':lang/projects/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return [...projectParams('en'), ...projectParams('fr')];
    },
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
