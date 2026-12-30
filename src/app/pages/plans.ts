import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Opening } from '../parts/opening.ts';
import { PlanExplorer } from '../parts/plan-explorer.ts';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-plans',
  imports: [Opening, PlanExplorer, RouterLink],
  template: `
    <app-opening shape="plan" field="mist" title="Find the home you’ve been imagining" text="Six sample homes, from a two-bedroom cottage to a five-bedroom house. Filter them, open one, and read it room by room." />
    <section class="band plain" aria-labelledby="plans">
      <h2 id="plans" class="unseen">House plans</h2>
      <app-plan-explorer filters />
    </section>
    <section class="band mist" aria-labelledby="read">
      <div class="intro"><h2 id="read">How to read a floor plan</h2><p class="lead">A floor plan is the house seen from above, with the roof lifted off. Four signs are enough to find your way.</p></div>
      <ul class="ruled">
        @for (one of signs; track one[0]) { <li><h3>{{ one[0] }}</h3><p>{{ one[1] }}</p></li> }
      </ul>
    </section>
    <section class="band sun final" aria-labelledby="change">
      <h2 id="change">Almost right? Change it.</h2>
      <p class="lead">One more bedroom, a wider porch, or the whole house mirrored: a plan is a place to start. Describe what should be different.</p>
      <a class="btn" routerLink="/contact">Describe your home</a>
      <p class="note">These plans are samples, not construction documents. A licensed professional has to check any plan before it is built.</p>
    </section>
  `,
})
export class Plans {
  protected readonly signs = [
    ['Thick lines are outside walls', 'Thinner lines divide the rooms. Where a line stops, you can walk through.'],
    ['A quarter circle is a door', 'The arc shows which way it opens, and how much space it needs.'],
    ['A gap with a thin line is a window', 'Count them to see how much daylight a room gets, and from which sides.'],
    ['Numbers are feet', 'A room of 15′ × 13′ is 15 feet wide and 13 feet deep. The street is always at the bottom.'],
  ];

  constructor() {
    seo({ path: 'plans/', name: 'House plans', title: 'House plans to read room by room | Shrestory', description: 'Look through sample house plans by style, bedrooms and floors. Every plan is drawn to scale, with room sizes, doors, windows and living area.' });
  }
}
