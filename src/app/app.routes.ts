import { Routes } from '@angular/router';
import { Home } from './pages/home.ts';

/** Every page is made ahead as a file of its own. tools/seo.ts puts them into the sitemap. */
export const routes: Routes = [
  { path: '', component: Home },
  { path: 'plans', loadComponent: () => import('./pages/plans.ts').then((m) => m.Plans) },
  { path: 'homeowners', loadComponent: () => import('./pages/homeowners.ts').then((m) => m.Homeowners) },
  { path: 'contractors', loadComponent: () => import('./pages/contractors.ts').then((m) => m.Contractors) },
  { path: 'roadmap', loadComponent: () => import('./pages/roadmap.ts').then((m) => m.Roadmap) },
  { path: 'about', loadComponent: () => import('./pages/about.ts').then((m) => m.About) },
  { path: 'contact', loadComponent: () => import('./pages/contact.ts').then((m) => m.Contact) },
  { path: 'privacy', loadComponent: () => import('./pages/privacy.ts').then((m) => m.Privacy) },
  // The build turns this one into 404.html, which hosts show for unknown addresses.
  { path: '404', loadComponent: () => import('./pages/not-found.ts').then((m) => m.NotFound) },
  { path: '**', loadComponent: () => import('./pages/not-found.ts').then((m) => m.NotFound) },
];
