import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { createI18n, type Values } from '@geeth.io/internationalization';
import { messages } from './messages';

/** The texts of the site, from Geeth Internationalization. */
@Injectable({ providedIn: 'root' })
export class Language {
  readonly i18n = createI18n({
    messages,
    // Only a browser can remember the visitor's language. Node warns when localStorage is used without a file.
    storage: isPlatformBrowser(inject(PLATFORM_ID)) ? 'geeth-locale' : false,
  });
  private readonly locale = signal(this.i18n.locale);

  constructor() {
    this.i18n.onChange((locale) => this.locale.set(locale));
  }

  t(key: string, values?: Values): string {
    this.locale(); // templates that read a text are drawn again when the language changes
    return this.i18n.t(key, values);
  }
}
