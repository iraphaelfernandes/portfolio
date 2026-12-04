# Portfolio

Angular standalone application with SSR-based prerendering and static output for Cloudflare Pages.

## Requirements

Use the Node.js version pinned in `.nvmrc`.

## Local development

From this directory:

```bash
npm ci
npm start
```

The development server is available at `http://localhost:4200/`.

## Validation

```bash
npm run format:check
npm run lint
npm test -- --watch=false
npm run build
npx playwright install chromium
npm run e2e
```

The production build prerenders the configured routes to `dist/portfolio/browser`.

The shared shell includes the dark/light theme control, an English/French language toggle, responsive navigation, and the initial design tokens. Theme choice follows the system preference by default and is saved in browser storage when changed. The UI supports `/en/...` and `/fr/...` routes; `/` selects the saved language or detects French from the browser language. Current shell strings are in `src/assets/i18n/`, with checks for matching keys and missing references. The Projects route lists validated Markdown case studies. Home and About provide bilingual structural placeholders ready for owner-supplied content.

## Project content

Place paired case studies in `src/content/en/projects/<slug>.md` and `src/content/fr/projects/<slug>.md`. Both files must use the same slug. Front matter is validated by `npm run build:content` before every build:

```yaml
---
title: Project title
summary: One sentence, maximum 160 characters
order: 1
featured: true
tags: ['Angular', 'TypeScript']
stack: ['Angular', 'TypeScript']
links:
  repo: https://github.com/example/project
  demo: https://example.com
cover: /assets/projects/project.webp
status: live
---
```

The body uses Markdown. Recommended headings are Problem, Approach, Architecture, Decisions and trade-offs, Result, and What I would do next. The build fails if required fields are missing or the project slug does not exist in both languages.

## Cloudflare Pages

Connect the repository to Cloudflare Pages using Git integration. Since this Angular app lives in `portfolio/`, configure:

- Root directory: `portfolio`
- Build command: `npm run build`
- Build output directory: `dist/portfolio/browser`
- Environment variable: `NODE_VERSION=26.13.1`

Cloudflare Pages Git integration handles production deployments from `main` and preview deployments for pull requests. The first live deployment requires connecting the repository and Pages project in the Cloudflare dashboard.
