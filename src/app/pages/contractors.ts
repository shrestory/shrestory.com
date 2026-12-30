import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Opening } from '../parts/opening.ts';
import { Icon } from '../shared/icon.ts';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-contractors',
  imports: [Icon, Opening, RouterLink],
  template: `
    <app-opening shape="crew" field="sun" title="Build homes. The work speaks for you." text="Better requests, one place for each job, and a portfolio that grows while you work. This is what Shrestory is building for contractors.">
      <a class="btn" routerLink="/contact" [queryParams]="{ for: 'contractor' }">Prepare your profile</a>
    </app-opening>
    <section class="band plain" aria-labelledby="what">
      <div class="intro"><h2 id="what">From the first request to the next customer</h2></div>
      <ul class="ruled six">
        @for (one of parts; track one.name) {
          <li><app-icon [name]="one.icon" /><h3>{{ one.name }}</h3><p>{{ one.says }}</p><p class="note">Stage {{ one.stage }} of the roadmap</p></li>
        }
      </ul>
    </section>
    <section class="band mist beside" aria-labelledby="jobs">
      <div class="intro"><h2 id="jobs">Every job, and what it waits for</h2><p class="lead">One table for the office. It shows each house, its stage, and the one thing that holds it up. The jobs are samples.</p></div>
      <table class="jobs">
        <thead><tr><th scope="col">Project</th><th scope="col">Stage</th><th scope="col">Waiting for</th></tr></thead>
        <tbody>
          @for (one of jobs; track one[0]) { <tr><th scope="row">{{ one[0] }}</th><td data-name="Stage">{{ one[1] }}</td><td data-name="Waiting for">{{ one[2] }}</td></tr> }
        </tbody>
      </table>
    </section>
    <section class="band deep beside" aria-labelledby="site">
      <div class="intro"><h2 id="site">Made for one hand on site</h2></div>
      <ul class="ticks lead">
        <li><app-icon name="camera" />Take a photo, and it already knows its project, date and stage.</li>
        <li><app-icon name="list-check" />See the three things that matter today, and tick them off.</li>
        <li><app-icon name="chat" />Ask the office in the photo itself. The answer stays with it.</li>
      </ul>
    </section>
    <section class="band leaf final" aria-labelledby="final">
      <h2 id="final">Be ready when the doors open</h2>
      <p class="lead">Write down your company, where you work and what you build, so your profile text is ready.</p>
      <div class="btns"><a class="btn" routerLink="/contact" [queryParams]="{ for: 'contractor' }">Prepare your profile</a><a class="btn quiet" routerLink="/roadmap">See the roadmap</a></div>
    </section>
  `,
})
export class Contractors {
  protected readonly parts = [
    { icon: 'search', name: 'Get found', says: 'A profile with your service areas, your specialties and homes you have finished.', stage: 1 },
    { icon: 'mail', name: 'Requests worth answering', says: 'Each one comes with a house plan, a place and what the owners want to change.', stage: 1 },
    { icon: 'camera', name: 'Photos in the right place', says: 'What the crew photographs is filed by room and stage, not lost in somebody’s phone.', stage: 2 },
    { icon: 'chat', name: 'Decisions in writing', says: 'Owners approve changes next to the drawing. Nobody has to remember a phone call.', stage: 3 },
    { icon: 'star', name: 'A portfolio from real work', says: 'Pick the best photos of a finished home, ask for a review, and publish both.', stage: 4 },
    { icon: 'wallet', name: 'Proposals and payments', says: 'From the signed proposal to the last invoice, beside the job they belong to.', stage: 5 },
  ];
  protected readonly jobs = [
    ['Alder House', 'Services', 'Homeowner approval'],
    ['Hillside house', 'Framing', 'Window delivery'],
    ['Porch cottage', 'Handover', 'Final invoice'],
    ['Mill Road addition', 'Planning', 'Permit'],
  ];

  constructor() {
    seo({ path: 'contractors/', name: 'Contractors', title: 'For contractors: requests, projects, portfolio | Shrestory', description: 'What Shrestory is building for contractors: a profile that shows your work, requests with a plan attached, and one project for office and crew.' });
  }
}
