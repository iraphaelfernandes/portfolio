import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ProjectContent } from '../content.generated';
import { Language } from './language';
import { BadgeComponent } from './badge.component';

@Component({
  selector: 'app-project-card',
  imports: [BadgeComponent, RouterLink, TranslocoPipe],
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCardComponent {
  readonly project = input.required<ProjectContent>();
  readonly language = input.required<Language>();
}
