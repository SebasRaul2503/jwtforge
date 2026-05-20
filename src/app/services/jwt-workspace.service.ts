import { Injectable, computed, effect, inject, signal } from '@angular/core';

import type { JwtToken, SecurityWarning, TimelineData, ValidationResult } from '@models/jwt';
import { buildTimeline } from '@utils/jwt-timeline';
import { validateJwt } from '@validators/jwt-validator';

import { ClockService } from './clock.service';
import { LocalStorageService } from './local-storage.service';
import { WorkspaceHistoryService } from './workspace-history.service';

const SESSION_KEY = 'session.rawInput.v1';
const HISTORY_DEBOUNCE_MS = 800;

/**
 * Reactive state for the JWT workspace. The component layer reads signals
 * derived from {@link rawInput}; mutating the input automatically refreshes
 * every downstream computed value.
 *
 * The service also handles persistence: the last entered token is restored
 * across reloads, and successfully parsed tokens are recorded into history
 * after a short debounce.
 */
@Injectable({ providedIn: 'root' })
export class JwtWorkspaceService {
  private readonly clock = inject(ClockService);
  private readonly storage = inject(LocalStorageService);
  private readonly history = inject(WorkspaceHistoryService);

  private readonly _rawInput = signal<string>(this.restoreInitialInput());

  /** Raw user-provided token text. */
  readonly rawInput = this._rawInput.asReadonly();

  /** Whether the user has entered anything meaningful yet. */
  readonly hasInput = computed<boolean>(() => this._rawInput().trim().length > 0);

  /** Full validation result for the current input. */
  readonly validation = computed<ValidationResult | null>(() => {
    if (!this.hasInput()) {
      return null;
    }
    return validateJwt(this._rawInput());
  });

  /** Parsed token, or null if validation failed or no input. */
  readonly token = computed<JwtToken | null>(() => {
    const result = this.validation();
    return result?.ok ? result.token : null;
  });

  /** Security warnings, or empty when there is no valid token. */
  readonly warnings = computed<SecurityWarning[]>(() => {
    const result = this.validation();
    return result?.ok ? result.warnings : [];
  });

  /** Timeline data for the current token, or null when unavailable. */
  readonly timeline = computed<TimelineData | null>(() => {
    const token = this.token();
    return token ? buildTimeline(token.payload, this.clock.nowSeconds()) : null;
  });

  private historyTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Persist the raw input across reloads (debounced via effect re-runs).
    effect(() => {
      const value = this._rawInput().trim();
      if (value.length === 0) {
        this.storage.remove(SESSION_KEY);
      } else {
        this.storage.write<string>(SESSION_KEY, value);
      }
    });

    // Record successfully-parsed tokens into history after a debounce.
    effect(() => {
      const value = this._rawInput().trim();
      const valid = this.token() !== null;
      if (this.historyTimer !== null) {
        clearTimeout(this.historyTimer);
      }
      if (!valid || value.length === 0) {
        return;
      }
      this.historyTimer = setTimeout(() => {
        this.history.record(value);
      }, HISTORY_DEBOUNCE_MS);
    });
  }

  setInput(value: string): void {
    this._rawInput.set(value);
  }

  clear(): void {
    this._rawInput.set('');
  }

  loadFromHistory(raw: string): void {
    this._rawInput.set(raw);
  }

  private restoreInitialInput(): string {
    const restored = this.storage.read<string>(SESSION_KEY);
    return typeof restored === 'string' ? restored : '';
  }
}
