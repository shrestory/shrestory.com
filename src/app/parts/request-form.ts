import { afterNextRender, Component, computed, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PLANS } from '../data/plans.ts';
import { SITE } from '../site.ts';

type Topic = 'home' | 'contractor' | 'other';
type Field = { id: string; name: string; type?: 'email' | 'long' | 'plan'; fill?: string; wrong?: string; hint?: string };

const NAME: Field = { id: 'name', name: 'Your name', fill: 'name', wrong: 'Enter your name.' };
const EMAIL: Field = { id: 'email', name: 'Email', type: 'email', fill: 'email', wrong: 'Enter an email address, such as name@example.com.' };
const TEXT: Field = { id: 'text', name: 'What should we know? (optional)', type: 'long' };
const TOPICS: { id: Topic; name: string; title: string; fields: Field[] }[] = [
  {
    id: 'home', name: 'I want to build a home', title: 'A home to build',
    fields: [NAME, EMAIL, { id: 'place', name: 'City and state where you will build', wrong: 'Enter a city and state, such as Raleigh, NC.' }, { id: 'plan', name: 'House plan (optional)', type: 'plan' }, { ...TEXT, hint: 'The lot, the time you have in mind, or what the plan should do differently.' }],
  },
  {
    id: 'contractor', name: 'I am a contractor', title: 'A contractor profile',
    fields: [{ id: 'company', name: 'Company name', fill: 'organization', wrong: 'Enter the name of your company.' }, EMAIL, { id: 'place', name: 'Where you work', wrong: 'Enter at least one city and state, such as Cary, NC.' }, { id: 'skills', name: 'What you build (optional)', hint: 'Such as custom homes, additions or wood framing.' }, TEXT],
  },
  { id: 'other', name: 'Something else', title: 'A message', fields: [NAME, EMAIL, { id: 'text', name: 'Your message', type: 'long', wrong: 'Write your message.' }] },
];

/**
 * Prepares a request. There is no server behind the website yet, so it says plainly that nothing was sent, and offers the
 * text to copy. With an address in site.ts, it also opens the visitor's email program.
 */
@Component({
  selector: 'app-request-form',
  template: `
    <form class="request" novalidate (submit)="prepare($event)" (input)="ready.set('')">
      <fieldset>
        <legend>What is it about?</legend>
        <div class="chips">
          @for (one of topics; track one.id) {
            <label><input type="radio" name="topic" [value]="one.id" [checked]="topic() === one.id" (change)="choose(one.id)" />{{ one.name }}</label>
          }
        </div>
      </fieldset>
      <div class="fields">
        @for (field of about().fields; track about().id + field.id) {
          <div class="field" [class.wide]="field.type === 'long'">
            <label [for]="'f-' + field.id">{{ field.name }}</label>
            @switch (field.type) {
              @case ('long') {
                <textarea [id]="'f-' + field.id" [name]="field.id" rows="4" maxlength="2000" [attr.aria-required]="field.wrong ? true : null" [attr.aria-invalid]="wrong()[field.id] ? true : null" [attr.aria-describedby]="notes(field)"></textarea>
              }
              @case ('plan') {
                <select [id]="'f-' + field.id" [name]="field.id">
                  <option value="">No plan yet</option>
                  @for (plan of plans; track plan.id) {
                    <option [value]="plan.name" [selected]="plan.id === chosen()">{{ plan.name }}</option>
                  }
                </select>
              }
              @default {
                <input [id]="'f-' + field.id" [name]="field.id" [type]="field.type ?? 'text'" maxlength="200" [attr.autocomplete]="field.fill ?? 'off'" [attr.aria-required]="field.wrong ? true : null" [attr.aria-invalid]="wrong()[field.id] ? true : null" [attr.aria-describedby]="notes(field)" />
              }
            }
            @if (wrong()[field.id]; as text) { <p class="wrong" [id]="'w-' + field.id">{{ text }}</p> }
            @if (field.hint) { <p class="note" [id]="'h-' + field.id">{{ field.hint }}</p> }
          </div>
        }
      </div>
      <div><button class="btn" type="submit">Prepare my message</button></div>
    </form>
    @if (ready(); as text) {
      <section class="ready" tabindex="-1" #result aria-labelledby="ready">
        <h2 id="ready">Your message is ready</h2>
        @if (email) {
          <p>Nothing has been sent yet. Open it in your email program, or copy the text.</p>
        } @else {
          <p><strong>Nothing has been sent.</strong> This website cannot deliver messages yet, so please copy your text and keep it.</p>
        }
        <pre>{{ text }}</pre>
        <div class="btns">
          @if (email) { <a class="btn" [href]="mail()">Open in email</a> }
          <button class="btn quiet" type="button" (click)="copy()">Copy the text</button>
        </div>
        <p role="status">{{ copied() }}</p>
      </section>
    }
  `,
})
export class RequestForm {
  protected readonly topics = TOPICS;
  protected readonly plans = PLANS;
  protected readonly email = SITE.email;
  protected readonly topic = signal<Topic>('home');
  protected readonly chosen = signal('');
  protected readonly wrong = signal<Record<string, string>>({});
  protected readonly ready = signal('');
  protected readonly copied = signal('');
  protected readonly about = computed(() => TOPICS.find((one) => one.id === this.topic())!);
  protected readonly mail = computed(() => `mailto:${this.email}?subject=${encodeURIComponent(this.about().title)}&body=${encodeURIComponent(this.ready())}`);
  private readonly result = viewChild<ElementRef<HTMLElement>>('result');
  private readonly injector = inject(Injector);

  constructor() {
    // The page is made ahead, without knowing which link leads to it. What the link says is read in the browser.
    const route = inject(ActivatedRoute);
    afterNextRender(() => {
      const query = route.snapshot.queryParamMap;
      if (query.get('for') === 'contractor') this.topic.set('contractor');
      if (PLANS.some((plan) => plan.id === query.get('plan'))) this.chosen.set(query.get('plan')!);
    });
  }

  protected choose(topic: Topic): void {
    this.topic.set(topic);
    this.wrong.set({});
  }

  protected notes(field: Field): string | null {
    return [this.wrong()[field.id] && `w-${field.id}`, field.hint && `h-${field.id}`].filter(Boolean).join(' ') || null;
  }

  protected prepare(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const values = new FormData(form);
    const valueOf = (field: Field) => String(values.get(field.id) ?? '').trim();
    const { fields, title } = this.about();
    const wrong = fields.filter((field) => field.wrong && (field.type === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valueOf(field)) : !valueOf(field)));
    this.wrong.set(Object.fromEntries(wrong.map((field) => [field.id, field.wrong!])));
    this.copied.set('');
    if (wrong.length) {
      this.ready.set('');
      form.querySelector<HTMLElement>(`#f-${wrong[0]!.id}`)?.focus();
      return;
    }
    const lines = fields.filter(valueOf).map((field) => `${field.name.replace(' (optional)', '')}: ${valueOf(field)}`);
    this.ready.set([title, '', ...lines].join('\n'));
    afterNextRender(() => this.result()?.nativeElement.focus(), { injector: this.injector });
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.ready());
      this.copied.set('Copied.');
    } catch {
      // Copying can be forbidden. The text is then marked, ready for the keyboard.
      const text = this.result()?.nativeElement.querySelector('pre');
      if (text) getSelection()?.selectAllChildren(text);
      this.copied.set('Your browser did not allow copying. The text is marked, so you can copy it yourself.');
    }
  }
}
