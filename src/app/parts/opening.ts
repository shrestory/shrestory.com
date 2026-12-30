import { Component, input } from '@angular/core';
import { Film } from '../film/film.ts';
import type { Shape } from '../film/shapes.ts';

/** The top of a page: its name, and one shape of the film that builds itself beside it. */
@Component({
  selector: 'app-opening',
  imports: [Film],
  template: `
    <div class="film short" appFilm>
      <div class="stage" aria-hidden="true"><canvas></canvas></div>
      <section [class]="field()" [attr.data-shape]="shape()" data-side="0.46">
        <div class="say">
          <h1>{{ title() }}</h1>
          <p class="lead">{{ text() }}</p>
          <ng-content />
        </div>
      </section>
    </div>
  `,
})
export class Opening {
  readonly shape = input.required<Shape>();
  readonly field = input.required<'leaf' | 'mist' | 'sun' | 'deep'>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();
}
