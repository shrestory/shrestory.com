import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { checkMessages } from '@geeth.io/internationalization';
import { App } from './app';
import { routes } from './app.routes';
import { PLANS } from './data/plans.ts';
import { COUNT, SHAPES } from './film/shapes.ts';
import { messages } from './shared/messages.ts';

describe('App', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  it('shows the menu and the theme panel in the bar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.top geeth-theme')).toBeTruthy();
    expect([...page.querySelectorAll('.pages a')].map((link) => link.textContent?.trim())).toEqual([
      'House plans', 'Homeowners', 'Contractors', 'Roadmap', 'About', 'Contact',
    ]);
  });

  it('shows the company at the end of every page, without an email', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const end: HTMLElement = fixture.nativeElement.querySelector('.bottom');
    for (const text of ['Geeth Limited Liability Co.', '1431 Mohican Trl', 'Waukesha, WI 53189, USA', 'Geeth LLC. All rights reserved.']) expect(end.textContent).toContain(text);
    expect(end.querySelector('address a')?.getAttribute('href')).toBe('tel:+12692177377');
    expect(end.textContent).not.toContain('@');
  });

  it.each(routes.filter(({ path }) => path !== '**').map(({ path }) => path!))('shows the page "%s" with one heading and its own tags', async (path) => {
    const harness = await RouterTestingHarness.create(`/${path}`);
    expect(harness.routeNativeElement!.querySelectorAll('h1').length).toBe(1);
    expect(document.title).toContain('Shrestory');
    if (path !== '404') expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://shrestory.com/${path && `${path}/`}`);
  });

  it('filters the house plans and draws the chosen floor', async () => {
    const harness = await RouterTestingHarness.create('/plans');
    const page = harness.routeNativeElement!;
    const press = (text: string) => {
      [...page.querySelectorAll('button')].find((button) => button.textContent?.includes(text))!.click();
      harness.detectChanges();
    };
    expect(page.querySelectorAll('.houses li').length).toBe(PLANS.length);
    press('4 or more');
    expect(page.querySelectorAll('.houses li').length).toBe(PLANS.filter((plan) => plan.beds >= 4).length);
    press('Harrow House');
    press('Second floor');
    expect(page.querySelector('.fp')?.getAttribute('aria-label')).toContain('Harrow House, second floor');
  });

  it('checks the form and says that nothing was sent', async () => {
    const harness = await RouterTestingHarness.create('/contact');
    const page = harness.routeNativeElement!;
    const send = () => {
      page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      harness.detectChanges();
    };
    send();
    expect(page.querySelectorAll('.wrong').length).toBe(3);
    for (const [id, value] of [['name', 'Ana Sample'], ['email', 'ana@example.com'], ['place', 'Raleigh, NC']]) page.querySelector<HTMLInputElement>(`#f-${id}`)!.value = value!;
    send();
    expect(page.querySelectorAll('.wrong').length).toBe(0);
    expect(page.querySelector('.ready')?.textContent).toContain('Nothing has been sent');
    expect(page.querySelector('.ready pre')?.textContent).toContain('Ana Sample');
  });

  it('has enough pieces for every shape of the film', () => {
    for (const shape of Object.values(SHAPES)) {
      const pieces = shape();
      expect(pieces.length).toBeLessThanOrEqual(COUNT);
      expect(pieces.flat().every(Number.isFinite)).toBe(true);
    }
  });

  it('has complete translations', () => {
    expect(checkMessages(messages)).toEqual([]);
  });
});
