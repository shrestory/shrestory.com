import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QUESTIONS } from '../data/questions.ts';
import { Opening } from '../parts/opening.ts';
import { Questions } from '../parts/questions.ts';
import { seo } from '../shared/seo.ts';

@Component({
  selector: 'app-about',
  imports: [Opening, Questions, RouterLink],
  template: `
    <app-opening shape="frame" field="leaf" title="One place for the whole story of a home" text="Building a home usually means a plan in one place, a contractor in another, photos on five phones and decisions nobody wrote down. Shrestory brings them together." />
    <section class="band plain" aria-labelledby="believe">
      <div class="intro"><h2 id="believe">What we hold on to</h2></div>
      <ul class="ruled">
        @for (one of beliefs; track one[0]) { <li><h3>{{ one[0] }}</h3><p>{{ one[1] }}</p></li> }
      </ul>
    </section>
    <section class="band mist beside" id="questions" aria-labelledby="asked">
      <div class="intro"><h2 id="asked">Questions people ask</h2></div>
      <app-questions />
    </section>
    <section class="band deep final" aria-labelledby="final">
      <h2 id="final">See where it is going</h2>
      <p class="lead">The roadmap says what comes first, and what has to wait.</p>
      <a class="btn" routerLink="/roadmap">See the roadmap</a>
    </section>
  `,
})
export class About {
  protected readonly beliefs = [
    ['A home is a story', 'It has a beginning, many hands and a few surprises. All of it is worth keeping, not only the photo at the end.'],
    ['Everyone sees the same house', 'Owners, office and crew look at one project, each with what they need from it.'],
    ['Written down beats remembered', 'What was decided stays beside the drawing or photo it is about.'],
    ['We say what is ready', 'Samples are called samples, and plans for later are called plans.'],
  ];

  constructor() {
    seo({ path: 'about/', name: 'About', title: 'About Shrestory, and questions people ask', description: 'What Shrestory is, what it is not, and answers about house plans, contractors, site photos and progress. A platform for building homes together.', questions: QUESTIONS });
  }
}
