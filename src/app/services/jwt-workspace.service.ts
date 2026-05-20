import { Injectable, computed, inject, signal } from '@angular/core';

import type { JwtToken, SecurityWarning, TimelineData, ValidationResult } from '@models/jwt';
import { buildTimeline } from '@utils/jwt-timeline';
import { validateJwt } from '@validators/jwt-validator';

import { ClockService } from './clock.service';

/**
 * Reactive state for the JWT workspace. The component layer reads signals
 * derived from {@link rawInput}; mutating the input automatically refreshes
 * every downstream computed value.
 */
@Injectable({ providedIn: 'root' })
export class JwtWorkspaceService {
  private readonly clock = inject(ClockService);
  private readonly _rawInput = signal<string>('');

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

  setInput(value: string): void {
    this._rawInput.set(value);
  }

  clear(): void {
    this._rawInput.set('');
  }
}
