import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Opening } from '../parts/opening.ts';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-not-found',
  imports: [Opening, RouterLink],
  template: `
    <app-opening shape="delivery" field="sun" title="Nothing has been built here yet" text="The material is on the lot, but there is no page at this address. It may have moved, or the link has a typing error.">
      <div class="btns"><a class="btn" routerLink="/">Go to the home page</a><a class="btn quiet" routerLink="/plans">Explore house plans</a></div>
    </app-opening>
  `,
})
export class NotFound {
  constructor() {
    seo({ path: '404/', title: 'Page not found | Shrestory', description: 'There is no page at this address. Go to the home page or explore the house plans.', hidden: true });
  }
}
