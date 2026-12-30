import { Component } from '@angular/core';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-privacy',
  template: `
    <section class="band plain">
      <div class="words">
        <h1>Privacy and terms</h1>
        <p class="lead">This website is a preview. It has no accounts, no ads and no tracking.</p>
        <h2>What this website keeps</h2>
        <p>What you type into the form stays in your browser until you leave the page. The website does not send it anywhere.</p>
        <p>If you change the look with the theme button, your browser remembers that choice on your device. You can remove it with “Reset” in the same panel.</p>
        <p>The company that hosts the website may record technical details of each visit, such as the address of your connection, to keep the service safe.</p>
        <h2 id="terms">What you see here</h2>
        <p>The house plans, projects and people are samples. They are not construction documents, offers or recommendations. Do not build from them.</p>
        <p>Shrestory is a technology platform, not a construction company, an architect or an engineer.</p>
        <h2>What comes later</h2>
        <p>A full privacy policy and full terms of service will be published here before accounts open.</p>
      </div>
    </section>
  `,
})
export class Privacy {
  constructor() {
    seo({ path: 'privacy/', name: 'Privacy and terms', title: 'Privacy and terms of this website | Shrestory', description: 'What this preview of Shrestory keeps, and what it does not: no accounts, no ads, no tracking. All plans, projects and people are samples.' });
  }
}
