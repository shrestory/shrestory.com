/**
 * Writes what search engines and AI assistants read, with Geeth SEO: robots.txt, sitemap.xml, llms.txt and llms-full.txt.
 * It also makes 404.html, the page that hosts show for unknown addresses. `npm run build` runs it after the pages are made.
 */
import { existsSync, readdirSync, readFileSync, renameSync, rmdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { llms, llmsFull, markdown, robots, sitemap } from '@geeth.io/seo/files';
import { ROADMAP } from '../src/app/data/roadmap.ts';
import { SITE } from '../src/app/site.ts';

const folder = join(import.meta.dirname, '..', 'dist', 'shrestory.com', 'browser');
const write = (file: string, text: string) => writeFileSync(join(folder, file), text);

if (existsSync(join(folder, '404', 'index.html'))) {
  renameSync(join(folder, '404', 'index.html'), join(folder, '404.html'));
  rmdirSync(join(folder, '404'));
}

const names = readdirSync(folder, { withFileTypes: true })
  .filter((one) => one.isDirectory() && existsSync(join(folder, one.name, 'index.html')))
  .map((one) => one.name);
const pages = ['', ...names.map((name) => `${name}/`)].map((path) => {
  const html = readFileSync(join(folder, path, 'index.html'), 'utf8');
  const title = /<title>([^<]*)<\/title>/.exec(html)![1]!;
  const description = /<meta name="description" content="([^"]*)"/.exec(html)![1]!;
  return { path, html, title, description };
});

write('robots.txt', robots({ site: SITE.url }));
write('sitemap.xml', sitemap({ site: SITE.url, pages: pages.map(({ path }) => ({ path })) }));

const about =
  'Shrestory is a technology platform for building homes in the United States, not a construction company. The website is a preview: its house plans, projects and people are samples, and accounts are not open yet.';
write(
  'llms.txt',
  llms({
    site: SITE.url,
    title: SITE.name,
    summary: SITE.description,
    text: [about, `It is being built in five stages, in this order: ${ROADMAP.map((one, i) => `${i + 1}. ${one.name} (${one.items.join(', ')})`).join('; ')}.`],
    sections: [
      { title: 'Pages', links: pages.map(({ path, title, description }) => [title, path, description]) },
      { title: 'Optional', links: [['The full text of this website', 'llms-full.txt']] },
    ],
  }),
);
write('llms-full.txt', llmsFull({ site: SITE.url, title: SITE.name, about, pages: pages.map(({ path, html }) => ({ path, text: markdown(html) })) }));
console.log(`robots.txt, sitemap.xml (${pages.length} pages), llms.txt, llms-full.txt, 404.html`);
