import { Component, computed, input } from '@angular/core';
import { QUESTIONS } from '../data/questions.ts';
import { Icon } from '../shared/icon.ts';

/** Questions and answers. One is open at a time. */
@Component({
  selector: 'app-questions',
  imports: [Icon],
  template: `
    <div class="asked">
      @for (one of shown(); track one[0]) {
        <details name="questions" [open]="$first">
          <summary>{{ one[0] }}<app-icon name="plus" /></summary>
          <p>{{ one[1] }}</p>
        </details>
      }
    </div>
  `,
})
export class Questions {
  readonly count = input(QUESTIONS.length);
  protected readonly shown = computed(() => QUESTIONS.slice(0, this.count()));
}
