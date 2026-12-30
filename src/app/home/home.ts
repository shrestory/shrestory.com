import { Component, inject } from '@angular/core';
import { Icon } from '../shared/icon';
import { Language } from '../shared/language';
import { seo } from '../shared/seo';

@Component({
  selector: 'app-home',
  imports: [Icon],
  templateUrl: './home.html',
})
export class Home {
  protected readonly language = inject(Language);

  constructor() {
    seo({
      path: '',
      title: this.language.t('home.title'),
      description: this.language.t('home.description'),
    });
  }
}
