import { TestBed } from '@angular/core/testing';
import { ChristmasService } from './christmas.service';

describe('ChristmasService', () => {
  beforeEach(() => localStorage.clear());
  afterAll(() => localStorage.clear());

  it('is on by default', () => {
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
