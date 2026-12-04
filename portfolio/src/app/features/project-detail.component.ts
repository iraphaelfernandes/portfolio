import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { map } from 'rxjs';
import { LanguageService } from '../core/language.service';
import { ContentService } from '../core/content.service';
import { MarkdownComponent } from '../shared/markdown.component';

@Component({
  selector: 'app-project-detail',
  imports: [MarkdownComponent, RouterLink, TranslocoPipe],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly content = inject(ContentService);
  private readonly languageService = inject(LanguageService);

  protected readonly language = this.languageService.language;
  protected readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
    { initialValue: '' },
  );
  protected readonly project = computed(() =>
    this.content.getProject(this.language(), this.slug()),
  );
}
