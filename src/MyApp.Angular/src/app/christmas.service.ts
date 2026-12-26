import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'christmas';

@Injectable({ providedIn: 'root' })
export class ChristmasService {
  /** Checked once, when the app starts. */
  readonly inSeason = isChristmasSeason(new Date());
  readonly enabled = signal(this.inSeason && readSaved());

  toggle(): void {
    this.enabled.update(enabled => !enabled);

    try {
      localStorage.setItem(STORAGE_KEY, this.enabled() ? 'on' : 'off');
    } catch {
      // Storage can be blocked; the choice then lasts until reload.
    }
  }
}

/** December 1 to January 6, in the visitor's local time. */
function isChristmasSeason(date: Date): boolean {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 6);
}

function readSaved(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}
