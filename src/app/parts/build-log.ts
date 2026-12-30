import { Component, computed, signal } from '@angular/core';
import { STAGES } from '../data/stages.ts';
import { Icon } from '../shared/icon.ts';

/** The seven stages of a sample build, and what the project keeps of each. */
@Component({
  selector: 'app-build-log',
  imports: [Icon],
  template: `
    <div class="build" role="group" aria-label="Stages of the build">
      @for (one of stages; track one.name) {
        <button type="button" [class.past]="$index <= at()" [attr.aria-pressed]="$index === at()" (click)="at.set($index)">
          <app-icon [name]="one.icon" /><span>{{ one.name }}</span>
        </button>
      }
    </div>
    <article class="day" aria-live="polite">
      <div class="what">
        <h3>{{ stage().name }}</h3>
        <dl>
          <div><dt>When</dt><dd>{{ stage().when }}</dd></div>
          <div><dt>Where</dt><dd>{{ stage().room }}</dd></div>
          <div><dt>Who</dt><dd>{{ stage().by }}</dd></div>
        </dl>
      </div>
      <ol>
        @for (entry of stage().log; track entry) {
          <li><app-icon name="check" />{{ entry }}</li>
        }
      </ol>
      <p class="done">{{ stage().done }}</p>
    </article>
  `,
})
export class BuildLog {
  protected readonly stages = STAGES;
  protected readonly at = signal(2);
  protected readonly stage = computed(() => STAGES[this.at()]!);
}
