export interface ProjectContent {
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

export const PROJECTS: Record<'en' | 'fr', ProjectContent[]> = {
  en: [],
  fr: [],
};
