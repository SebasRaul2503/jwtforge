import { DestroyRef, Injectable, inject, signal } from '@angular/core';

/**
 * App-wide ticker. Emits the current epoch-seconds value, refreshed on a
 * cheap interval so derived UI (relative timestamps, timeline progress)
 * stays up to date without re-running validation every render.
 */
@Injectable({ providedIn: 'root' })
export class ClockService {
  private static readonly TICK_MS = 1000;

  private readonly _nowSeconds = signal<number>(Math.floor(Date.now() / 1000));
  readonly nowSeconds = this._nowSeconds.asReadonly();

  constructor() {
    const handle = setInterval(() => {
      this._nowSeconds.set(Math.floor(Date.now() / 1000));
    }, ClockService.TICK_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(handle));
  }
}
