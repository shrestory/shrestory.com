import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CHAPTERS } from '../data/chapters.ts';
import { ROADMAP } from '../data/roadmap.ts';
import { Film } from '../film/film.ts';
import { BuildLog } from '../parts/build-log.ts';
import { PlanExplorer } from '../parts/plan-explorer.ts';
import { Questions } from '../parts/questions.ts';
import { Icon } from '../shared/icon.ts';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-home',
  imports: [BuildLog, Film, Icon, PlanExplorer, Questions, RouterLink],
  templateUrl: './home.html',
})
export class Home {
  protected readonly chapters = CHAPTERS;
  protected readonly roadmap = ROADMAP;
  protected readonly at = signal(0);

  constructor() {
    seo({
      path: '',
      title: 'Shrestory | House plans, contractors and your build',
      description: 'Every story of a home, in one place. Explore house plans and see how Shrestory connects the plan, the contractor and each stage of construction.',
    });
  }
}
