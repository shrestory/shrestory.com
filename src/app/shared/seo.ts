import { DOCUMENT, inject } from '@angular/core';
import { applyTags, graph, pageTags, webSite, type Page } from '@geeth.io/seo';

const site = 'https://shrestory.com';

/** Sets the tags of a page, with Geeth SEO. Call it in the constructor of each page component. */
export function seo(page: Omit<Page, 'site'>): void {
  const data = graph(webSite(site, { name: 'shrestory.com' }));
  applyTags(pageTags({ site, siteName: 'shrestory.com', data, ...page }), inject(DOCUMENT));
}
