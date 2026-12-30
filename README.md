# shrestory.com

The website https://shrestory.com, made with Angular 22 and the Geeth libraries. It builds to static files, so any web host can
serve it.

This repository is a submodule of [root-shrestory.com](https://github.com/shrestory/root-shrestory.com).

## Set up

You need Node.js 22.22.3, 24.15, 26 or newer, and an npm token that can read the private `@geeth.io` packages.

1. Get the code:

   ```sh
   git clone --recurse-submodules https://github.com/shrestory/root-shrestory.com.git
   cd root-shrestory.com/shrestory.com
   git switch main
   ```

2. Create a file `.npmrc` in this folder. Git ignores it, so the token stays on your computer:

   ```ini
   //registry.npmjs.org/:_authToken=YOUR_TOKEN
   ```

3. Install and start:

   ```sh
   npm install
   npm start
   ```

The site is at http://localhost:4200. When another app uses that port, choose one: `npm start -- --port 4300`.

## Commands

| Command | Does |
| --- | --- |
| `npm start` | Starts the development server |
| `npm test` | Runs the tests |
| `npm run build` | Builds the site into `dist/shrestory.com/browser`, with the files for search engines |
| `npm run check` | Checks the built site: titles, descriptions, links, structured data |

## Where things are

| Path | Holds |
| --- | --- |
| `src/index.html` | The frame of every page: icons, default theme, and a title and description for a start |
| `src/app/app.html` | The bar at the top, the menu and the footer |
| `src/app/app.routes.ts` | The addresses of the pages |
| `src/app/pages/` | The pages |
| `src/app/parts/` | Parts of pages: the plan explorer, the build log, the form, the questions |
| `src/app/data/` | The texts and sample data: chapters, house plans, stages, roadmap, questions |
| `src/app/film/` | The 3D house: `shapes.ts` has the shapes, `stage.ts` draws them, `film.ts` follows the scrolling |
| `src/app/shared/` | The icon, the texts of the menu and the page tags |
| `src/app/site.ts` | The name, the address, the menu, the contact email and the company at the end of every page |
| `src/styles.scss`, `src/theme.scss` | The site's own styles, and what it takes from Geeth Theme |
| `tools/seo.ts` | Writes `robots.txt`, `sitemap.xml`, `llms.txt` and `404.html` after the build |
| `public/` | Files that are copied as they are: icons and the picture for link previews |

The 3D house is drawn in code, without pictures or a 3D library. A browser without WebGL shows the pages without it, and
visitors who want less motion see the shapes change without moving.

## Contact

The form has no server behind it. It prepares a text that visitors can copy, and says that nothing was sent. Write an address
into `email` in `src/app/site.ts`, and it also offers to open the visitor's email program.

## Geeth libraries

| Package | For | Used in |
| --- | --- | --- |
| `@geeth.io/theme` | Styles, and the panel where visitors choose a theme | `src/theme.scss`, `src/main.ts`, `src/index.html`, `angular.json`, and `<geeth-theme>` in `src/app/app.html` |
| `@geeth.io/icons` | Icons | `src/app/shared/icon.ts`: `<app-icon name="home" />` |
| `@geeth.io/internationalization` | Texts in several languages | `src/app/shared/language.ts`, with the texts in `messages.ts` |
| `@geeth.io/seo` | Title, description, link preview, structured data and the files for search engines | `src/app/shared/seo.ts`, `tools/seo.ts` |

## Add a page

1. Create a component in `src/app/pages/`, and call `seo()` in its constructor:

   ```ts
   seo({ path: 'news/', name: 'News', title: 'News | Shrestory', description: 'What this page is about.' });
   ```

2. Add it to `src/app/app.routes.ts`. The build puts it into the sitemap.
3. To show it in the menu, add it to `MENU` in `src/app/site.ts` and its name to `src/app/shared/messages.ts`.

## Publish

Every push to `main` tests, builds and publishes the website on GitHub Pages: `.github/workflows/publish.yml`. It needs a
repository secret named `NPM_TOKEN` that can read the private `@geeth.io` packages. To publish without a push, use
"Run workflow" on the Actions page.

For another host, run `npm run build` and upload the contents of `dist/shrestory.com/browser`. Set `404.html` as the page
for unknown addresses if the host asks for one.

After pushing a change here, record it in the root repository too:

```sh
cd ..
git add shrestory.com
git commit -m "Update shrestory.com submodule"
git push
```
