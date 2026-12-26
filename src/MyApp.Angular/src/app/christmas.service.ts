import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'christmas';

@Injectable({ providedIn: 'root' })
export class ChristmasService {
  readonly enabled = signal(readSaved());

  toggle(): void {
    this.enabled.update(enabled => !enabled);

    try {
      localStorage.setItem(STORAGE_KEY, this.enabled() ? 'on' : 'off');
    } catch {
      // Storage can be blocked; the choice then lasts until reload.
    }
  }
}

function readSaved(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}
