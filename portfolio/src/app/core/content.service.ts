import { Injectable } from '@angular/core';
import { PROJECTS, ProjectContent } from '../content.generated';
import { Language } from '../shared/language';

@Injectable({ providedIn: 'root' })
export class ContentService {
  getProjects(language: Language): ProjectContent[] {
    return PROJECTS[language];
  }

  getProject(language: Language, slug: string): ProjectContent | undefined {
    return PROJECTS[language].find((project) => project.slug === slug);
  }
}
