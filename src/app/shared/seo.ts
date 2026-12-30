import { DOCUMENT, inject } from '@angular/core';
import {
  applyTags,
  breadcrumbs,
  faq,
  graph,
  organization,
  pageTags,
  webPage,
  webSite,
  type Page,
} from '@geeth.io/seo';
import { SITE } from '../site.ts';

type About = Omit<Page, 'site' | 'data'> & {
  /** The name of the page in the trail under a search result. */
  name?: string;
  /** Questions and answers that can be read on the page. */
  questions?: [question: string, answer: string][];
};

/** Sets the title, description, link preview and structured data of a page. Call it in the constructor of each page component. */
export function seo({ name, questions, ...page }: About): void {
  const path = page.path ?? '';
  const { url, email, description } = SITE;
  const data = graph(
    organization(url, { name: SITE.name, description, logo: 'icon-512.png', ...(email && { email }) }),
    webSite(url, { name: SITE.name, description, language: 'en-US' }),
    webPage(url, path, { name: page.title, description: page.description, language: 'en-US' }),
    !!name && breadcrumbs(url, [[name, path]]),
    !!questions && faq(url, path, questions),
  );
  applyTags(
    pageTags({
      site: url,
      siteName: SITE.name,
      image: 'share.png',
      imageAlt: 'A white house with an orange roof, built from small pieces, beside the name Shrestory',
      data,
      ...page,
    }),
    inject(DOCUMENT),
  );
}
