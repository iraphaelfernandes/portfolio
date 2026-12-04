import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ContentService } from '../core/content.service';
import { LanguageService } from '../core/language.service';
import { SITE_CONFIG } from '../site.config';
import { ProjectCardComponent } from '../shared/project-card.component';

@Component({
  selector: 'app-home-page',
  imports: [ProjectCardComponent, RouterLink, TranslocoPipe],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {
  private readonly content = inject(ContentService);
  private readonly languageService = inject(LanguageService);

  protected readonly site = SITE_CONFIG;
  protected readonly language = this.languageService.language;
  protected readonly role = computed(() =>
    this.language() === 'fr' ? this.site.role.fr : this.site.role.en,
  );
  protected readonly featuredProjects = computed(() =>
    this.content.getProjects(this.language()).filter((project) => project.featured),
  );
  protected readonly cvPath = computed(() =>
    this.language() === 'fr' ? this.site.cvPath.fr : this.site.cvPath.en,
  );
}
