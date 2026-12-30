import { Component } from '@angular/core';
import { Opening } from '../parts/opening.ts';
import { RequestForm } from '../parts/request-form.ts';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-contact',
  imports: [Opening, RequestForm],
  template: `
    <app-opening shape="talk" field="mist" title="Tell us about your home" text="Or about the homes you build. A few lines are enough to put your request into words." />
    <section class="band plain beside" aria-labelledby="write">
      <div class="intro">
        <h2 id="write">Put it into words</h2>
        <p>Choose what it is about, and fill in what you know. You get a clear text that you can copy.</p>
        <p class="note">What you type stays in your browser. This website does not send or store it.</p>
      </div>
      <app-request-form />
    </section>
  `,
})
export class Contact {
  constructor() {
    seo({ path: 'contact/', name: 'Contact', title: 'Contact: describe the home you want | Shrestory', description: 'Put your request into words: the home you want to build, the plan you like and the place, or your profile as a contractor.' });
  }
}
