import { DOCUMENT, ViewportScroller } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon } from './shared/icon.ts';
import { Language } from './shared/language.ts';
import { COMPANY, MENU } from './site.ts';

@Component({
  selector: 'app-root',
  imports: [Icon, RouterLink, RouterLinkActive, RouterOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // for <geeth-theme>
  templateUrl: './app.html',
  host: { '(document:keydown.escape)': 'close()' },
})
export class App {
  protected readonly language = inject(Language);
  protected readonly menu = MENU;
  protected readonly company = COMPANY;
  protected readonly call = `tel:${COMPANY.phone.replace(/[^+\d]/g, '')}`;
  protected readonly year = new Date().getFullYear();
  protected readonly isOpen = signal(false);
  private readonly page = inject(DOCUMENT);

  constructor() {
    // Parts that a link leads to start below the bar at the top.
    inject(ViewportScroller).setOffset(() => [0, (this.page.querySelector<HTMLElement>('.top')?.offsetHeight ?? 68) - 1]);
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => event instanceof NavigationEnd && this.isOpen.set(false));
  }

  protected close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.page.querySelector<HTMLElement>('.menu')?.focus();
  }

  protected skip(): void {
    this.page.getElementById('text')?.focus();
  }
}
