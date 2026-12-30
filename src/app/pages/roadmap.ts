import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ROADMAP } from '../data/roadmap.ts';
import { Opening } from '../parts/opening.ts';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-roadmap',
  imports: [Opening, RouterLink],
  template: `
    <app-opening shape="rising" field="deep" title="Five stages, built in order" text="Shrestory grows the way a house does: each stage carries the next. This is the order we are building in. We give no dates, because a promise should hold." />
    <section class="band plain" aria-labelledby="stages">
      <h2 id="stages" class="unseen">The stages</h2>
      <ol class="floors">
        @for (one of roadmap; track one.name) {
          <li>
            <span class="number" aria-hidden="true">{{ $index + 1 }}</span>
            <div><h3>{{ one.name }}</h3><p>{{ one.line }}</p></div>
            <div><p>{{ one.says }}</p><ul class="tags">@for (item of one.items; track item) { <li>{{ item }}</li> }</ul></div>
          </li>
        }
      </ol>
    </section>
    <section class="band sun final" aria-labelledby="final">
      <h2 id="final">Which stage is yours?</h2>
      <p class="lead">Homeowners start with a plan. Contractors start with a profile.</p>
      <div class="btns"><a class="btn" routerLink="/homeowners">For homeowners</a><a class="btn quiet" routerLink="/contractors">For contractors</a></div>
    </section>
  `,
})
export class Roadmap {
  protected readonly roadmap = ROADMAP;

  constructor() {
    seo({ path: 'roadmap/', name: 'Roadmap', title: 'Roadmap: five stages, built in order | Shrestory', description: 'How Shrestory is being built: Get Found, Run a Job, Talk and Track, Show the Work, and Get Paid and Grow, with what belongs to each stage.' });
  }
}
