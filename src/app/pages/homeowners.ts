import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuildLog } from '../parts/build-log.ts';
import { Opening } from '../parts/opening.ts';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-homeowners',
  imports: [BuildLog, Opening, RouterLink],
  template: `
    <app-opening shape="home" field="leaf" title="Your home, from the first idea to the keys" text="Building a home should feel like watching something grow, not like chasing answers. Here is how Shrestory is meant to work for you.">
      <a class="btn" routerLink="/plans">Explore house plans</a>
    </app-opening>
    <section class="band plain" aria-labelledby="way">
      <div class="intro"><h2 id="way">Four steps to a front door</h2></div>
      <ol class="floors">
        @for (one of steps; track one[0]) {
          <li><span class="number" aria-hidden="true">{{ $index + 1 }}</span><h3>{{ one[0] }}</h3><p>{{ one[1] }}</p></li>
        }
      </ol>
    </section>
    <section class="band mist" aria-labelledby="follow">
      <div class="intro"><h2 id="follow">Follow a build, stage by stage</h2><p class="lead">A sample of the record you could keep. Choose a stage to see what happened, who did it and what was settled. The house and the people are made up.</p></div>
      <app-build-log />
    </section>
    <section class="band plain" aria-labelledby="ask">
      <div class="intro"><h2 id="ask">Before you choose a contractor</h2><p class="lead">Good questions to ask, with or without Shrestory.</p></div>
      <ul class="ruled">
        @for (one of asks; track one[0]) { <li><h3>{{ one[0] }}</h3><p>{{ one[1] }}</p></li> }
      </ul>
    </section>
    <section class="band leaf final" aria-labelledby="final">
      <h2 id="final">Start with a plan you like</h2>
      <p class="lead">Shrestory is a platform, not a construction company. You choose who builds your home, and the contract is between the two of you.</p>
      <div class="btns"><a class="btn" routerLink="/plans">Explore house plans</a><a class="btn quiet" routerLink="/contact">Tell us what you want to build</a></div>
    </section>
  `,
})
export class Homeowners {
  protected readonly steps = [
    ['Find a plan', 'Look for the number of bedrooms, the style and the size that fit your life. Read the plan, and note what you would change.'],
    ['Choose who builds it', 'Look at homes that contractors in your area have finished. Ask for a quotation, with your plan and your wishes attached.'],
    ['Follow the build', 'New photos, decisions and dates come to you, sorted by room and stage. Ask your question right where it belongs.'],
    ['Move in, and keep the record', 'With the keys come the drawings, the approvals and the photos. When something needs repair, you know what is behind the wall.'],
  ];
  protected readonly asks = [
    ['Are you licensed and insured here?', 'Rules differ by state and city. Ask for the license number and look it up yourself.'],
    ['May I see a home you finished?', 'Visit one if you can, and talk to the people who live in it.'],
    ['What is not in this price?', 'Permits, utility connections and changes can cost extra. Ask for the list in writing.'],
    ['Who is on site every day?', 'Know the name of the person who answers when something is unclear.'],
  ];

  constructor() {
    seo({ path: 'homeowners/', name: 'Homeowners', title: 'Building a home: how it works for owners | Shrestory', description: 'Four steps from a house plan to the front door: find a plan, choose a contractor, follow each stage of the build, and keep the full record.' });
  }
}
