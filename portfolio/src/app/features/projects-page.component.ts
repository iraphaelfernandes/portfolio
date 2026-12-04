import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { LanguageService } from '../core/language.service';
import { ContentService } from '../core/content.service';
import { ProjectCardComponent } from '../shared/project-card.component';

@Component({
  selector: 'app-projects-page',
  imports: [ProjectCardComponent, TranslocoPipe],
  templateUrl: './projects-page.component.html',
  styleUrl: './projects-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsPageComponent {
  private readonly content = inject(ContentService);
  private readonly languageService = inject(LanguageService);

  protected readonly language = this.languageService.language;
  protected readonly selectedTag = signal<string | null>(null);
  protected readonly projects = computed(() => this.content.getProjects(this.language()));
  protected readonly tags = computed(() =>
    [...new Set(this.projects().flatMap((project) => project.tags))].sort(),
  );
  protected readonly filteredProjects = computed(() =>
    this.selectedTag()
      ? this.projects().filter((project) => project.tags.includes(this.selectedTag()!))
      : this.projects(),
  );

  protected selectTag(tag: string | null): void {
    this.selectedTag.set(tag);
  }
}
