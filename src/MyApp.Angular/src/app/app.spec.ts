import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  const root = document.documentElement;

  beforeEach(async () => {
    root.removeAttribute('data-bs-theme');
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 25) });
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => vi.useRealTimers());

  afterAll(() => {
    root.removeAttribute('data-bs-theme');
    localStorage.clear();
  });

  async function render(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render the brand', async () => {
    const compiled = await render();
    const brand = compiled.querySelector('.brand');
    expect(brand?.textContent).toContain('MyApp');
    expect(brand?.getAttribute('href')).toBe('/jobs');
  });

  it('should have only the Jobs and Generate CV links in the navigation', async () => {
    const compiled = await render();
    const links = [...compiled.querySelectorAll('nav a')].map(a => [
      a.textContent?.trim(),
      a.getAttribute('href'),
    ]);
    expect(links).toEqual([
      ['Jobs', '/jobs'],
      ['Generate CV', '/generate-cv'],
    ]);
  });

  it('should show the theme button and About link', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const actions = (fixture.nativeElement as HTMLElement).querySelector('app-top-actions')!;
    const button = actions.querySelector('button')!;
    expect(actions.querySelector('a')?.textContent).toContain('About');
    expect(button.textContent).toContain('Dark mode');

    button.click();
    await fixture.whenStable();
    expect(root.getAttribute('data-bs-theme')).toBe('dark');
    expect(button.textContent).toContain('Light mode');
  });

  it('should show the Christmas background until it is turned off', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const background = compiled.querySelector('app-christmas-background');
    expect(background?.getAttribute('aria-hidden')).toBe('true');
    expect(background?.classList).toContain('no-print');

    const button = [...compiled.querySelectorAll('button')].find(b => b.textContent?.includes('Hide snow'))!;
    button.click();
    await fixture.whenStable();
    expect(compiled.querySelector('app-christmas-background')).toBeNull();
    expect(button.textContent).toContain('Let it snow');
  });

  it('should have no Christmas background or button out of season', async () => {
    vi.setSystemTime(new Date(2027, 5, 1));
    const compiled = await render();
    expect(compiled.querySelector('app-christmas-background')).toBeNull();
    expect(compiled.querySelector('app-top-actions')?.textContent).not.toContain('snow');
  });

  it.each(['/', '/counter', '/patterns/factory'])('should redirect %s to the jobs page', async url => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    expect(router.url).toBe('/jobs');
  });
});
