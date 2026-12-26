import { TestBed } from '@angular/core/testing';
import { ChristmasService } from './christmas.service';

describe('ChristmasService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 25) });
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it.each([
    [new Date(2026, 10, 30, 23, 59), false],
    [new Date(2026, 11, 1), true],
    [new Date(2027, 0, 6, 23, 59), true],
    [new Date(2027, 0, 7), false],
  ])('on %s is in season: %s', (now, expected) => {
    vi.setSystemTime(now);
    const service = TestBed.inject(ChristmasService);

    expect(service.inSeason).toBe(expected);
    expect(service.enabled()).toBe(expected);
  });

  it('is on by default in season', () => {
    expect(TestBed.inject(ChristmasService).enabled()).toBe(true);
  });

  it('reads a saved choice', () => {
    localStorage.setItem('christmas', 'off');

    expect(TestBed.inject(ChristmasService).enabled()).toBe(false);
  });

  it('toggles and saves the choice', () => {
    const service = TestBed.inject(ChristmasService);

    service.toggle();
    expect(service.enabled()).toBe(false);
    expect(localStorage.getItem('christmas')).toBe('off');

    service.toggle();
    expect(service.enabled()).toBe(true);
    expect(localStorage.getItem('christmas')).toBe('on');
  });
});
