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
| `npm run build` | Builds the site into `dist/shrestory.com/browser` |

## Where things are

| Path | Holds |
| --- | --- |
| `src/index.html` | The frame of every page: icon, default theme, and a title and description for a start |
| `src/app/app.html` | The bar at the top, and the place where pages appear |
| `src/app/app.routes.ts` | The addresses of the pages |
| `src/app/home/` | The home page |
| `src/app/shared/` | The icon, the texts and the page tags |
| `src/styles.scss` | The site's own styles |
| `public/` | Files that are copied as they are: `favicon.ico`, `robots.txt`, `sitemap.xml` |

## Geeth libraries

| Package | For | Used in |
| --- | --- | --- |
| `@geeth.io/theme` | Styles, and the panel where visitors choose a theme | `src/main.ts`, `src/index.html`, `angular.json`, and `<geeth-theme>` in `src/app/app.html` |
| `@geeth.io/icons` | Icons | `src/app/shared/icon.ts`: `<app-icon name="home" />` |
| `@geeth.io/internationalization` | Texts in several languages | `src/app/shared/language.ts`, with the texts in `messages.ts` |
| `@geeth.io/seo` | Title, description, link preview and structured data | `src/app/shared/seo.ts` |

## Add a page

1. Create a component next to `src/app/home/`, and call `seo()` in its constructor:

   ```ts
   seo({ path: 'about/', title: 'About', description: 'What this page is about.' });
   ```

2. Add it to `src/app/app.routes.ts`: `{ path: 'about', component: About }`.
3. Add its address to `public/sitemap.xml`.

Write its texts in `src/app/shared/messages.ts` and show them with `language.t('about.title')`, as the home page does.

## Publish

Run `npm run build` and upload the contents of `dist/shrestory.com/browser` to the web host.

After pushing a change here, record it in the root repository too:

```sh
cd ..
git add shrestory.com
git commit -m "Update shrestory.com submodule"
git push
```
