import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { checkMessages } from '@geeth.io/internationalization';
import { App } from './app';
import { routes } from './app.routes';
import { messages } from './shared/messages';

describe('App', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  it('shows the theme panel in the bar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.g-navbar geeth-theme')).toBeTruthy();
  });

  it('shows the home page with its text, icon and tags', async () => {
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toBe('shrestory.com');
    expect(page.querySelectorAll('app-icon path').length).toBeGreaterThan(0);
    expect(document.title).toBe('shrestory.com');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://shrestory.com/');
  });

  it('has complete translations', () => {
    expect(checkMessages(messages)).toEqual([]);
  });
});
