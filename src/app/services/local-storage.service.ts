import { Injectable } from '@angular/core';

/**
 * A thin, defensive wrapper around `window.localStorage`.
 *
 * - Returns `null` for any read that fails (storage unavailable, quota
 *   issues, corrupted JSON, missing key).
 * - Silently swallows write failures; persistence is a nice-to-have,
 *   not a hard requirement.
 * - Always namespaces keys under `jwtforge:` to avoid collisions.
 */
@Injectable({ providedIn: 'root' })
export class LocalStorageService {
  private static readonly NAMESPACE = 'jwtforge:';

  private readonly available = typeof globalThis !== 'undefined' && this.detectStorage();

  read<T>(key: string): T | null {
    if (!this.available) {
      return null;
    }
    try {
      const raw = window.localStorage.getItem(this.scoped(key));
      if (raw === null) {
        return null;
      }
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  write<T>(key: string, value: T): void {
    if (!this.available) {
      return;
    }
    try {
      window.localStorage.setItem(this.scoped(key), JSON.stringify(value));
    } catch {
      // Quota exceeded or other storage error — silently ignore.
    }
  }

  remove(key: string): void {
    if (!this.available) {
      return;
    }
    try {
      window.localStorage.removeItem(this.scoped(key));
    } catch {
      // ignore
    }
  }

  private scoped(key: string): string {
    return `${LocalStorageService.NAMESPACE}${key}`;
  }

  private detectStorage(): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return false;
      }
      const probe = `${LocalStorageService.NAMESPACE}__probe__`;
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }
}
