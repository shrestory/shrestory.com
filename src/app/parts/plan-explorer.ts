import { DecimalPipe } from '@angular/common';
import { booleanAttribute, Component, computed, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PLANS, type Plan } from '../data/plans.ts';
import { FloorPlan } from './floor-plan.ts';

/** A list of house plans, and the drawing of the chosen one. */
@Component({
  selector: 'app-plan-explorer',
  imports: [DecimalPipe, FloorPlan, RouterLink],
  template: `
    <div class="explorer">
      @if (filters()) {
        <div class="filters">
          <fieldset>
            <legend>Style</legend>
            <div class="chips">
              @for (one of ['All', 'Modern', 'Traditional']; track one) {
                <button type="button" [attr.aria-pressed]="style() === one" (click)="style.set(one)">{{ one }}</button>
              }
            </div>
          </fieldset>
          <fieldset>
            <legend>Bedrooms</legend>
            <div class="chips">
              @for (one of [0, 3, 4]; track one) {
                <button type="button" [attr.aria-pressed]="least() === one" (click)="least.set(one)">{{ one ? one + ' or more' : 'Any' }}</button>
              }
            </div>
          </fieldset>
          <fieldset>
            <legend>Floors</legend>
            <div class="chips">
              @for (one of [0, 1, 2]; track one) {
                <button type="button" [attr.aria-pressed]="high() === one" (click)="high.set(one)">{{ one || 'Any' }}</button>
              }
            </div>
          </fieldset>
        </div>
      }
      <div>
        <ul class="houses" aria-label="House plans">
          @for (plan of found(); track plan.id) {
            <li>
              <button type="button" [attr.aria-pressed]="plan === chosen()" (click)="chosen.set(plan)">
                <strong>{{ plan.name }}</strong>
                <span class="size">{{ plan.area | number }} sq ft</span>
                <span>{{ plan.look }}, {{ plan.beds }} bedrooms</span>
              </button>
            </li>
          }
        </ul>
        @if (filters()) {
          <p class="note" role="status">{{ found().length === 1 ? '1 plan fits' : found().length + ' plans fit' }}</p>
        }
      </div>
      @if (chosen(); as plan) {
        <article class="sheet">
          <div class="head">
            <h3>{{ plan.name }}</h3>
            @if (plan.floors.length > 1) {
              <div class="chips" role="group" aria-label="Floor">
                @for (one of plan.floors; track one.name) {
                  <button type="button" [attr.aria-pressed]="floor() === $index" (click)="floor.set($index)">{{ one.name }}</button>
                }
              </div>
            }
          </div>
          <app-floor-plan class="paper" [plan]="plan" [floor]="floor()" />
          <dl class="facts">
            <div><dt>Living area</dt><dd>{{ plan.area | number }} sq ft</dd></div>
            <div><dt>Bedrooms</dt><dd>{{ plan.beds }}</dd></div>
            <div><dt>Bathrooms</dt><dd>{{ plan.baths }}</dd></div>
            <div><dt>Floors</dt><dd>{{ plan.floors.length }}</dd></div>
            <div><dt>Garage</dt><dd>{{ plan.garage ? plan.garage + (plan.garage > 1 ? ' cars' : ' car') : 'None' }}</dd></div>
          </dl>
          <div class="last">
            <p>{{ plan.note }}</p>
            <a class="btn" routerLink="/contact" [queryParams]="{ plan: plan.id }">Ask about {{ plan.name }}</a>
          </div>
        </article>
      } @else {
        <p class="sheet">No sample plan fits all of that. Choose “Any” in one of the rows to see more.</p>
      }
    </div>
  `,
})
export class PlanExplorer {
  readonly filters = input(false, { transform: booleanAttribute });
  protected readonly style = signal('All');
  protected readonly least = signal(0);
  protected readonly high = signal(0);
  protected readonly found = computed(() =>
    PLANS.filter(
      (plan) =>
        (this.style() === 'All' || plan.style === this.style()) &&
        plan.beds >= this.least() &&
        (!this.high() || plan.floors.length === this.high()),
    ),
  );
  /** The chosen plan stays while it fits the filters. */
  protected readonly chosen = linkedSignal<Plan[], Plan | undefined>({
    source: this.found,
    computation: (found, before) => found.find((plan) => plan === before?.value) ?? found[0],
  });
  protected readonly floor = linkedSignal({ source: this.chosen, computation: () => 0 });
}
