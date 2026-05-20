import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import type { JwtClaimValue } from '@models/jwt';
import { JwtWorkspaceService } from '@services/jwt-workspace.service';
import { ToastService } from '@services/toast.service';
import { CollapsibleSectionComponent } from '@shared/ui/collapsible-section.component';
import { IconButtonComponent } from '@shared/ui/icon-button.component';
import { JsonViewerComponent } from '@shared/ui/json-viewer.component';
import { PanelHeaderComponent } from '@shared/ui/panel-header.component';
import { type GeneratorAlgorithm, generateJwt, generateSecret } from '@utils/jwt-generator';
import { JWT_PRESETS } from '@utils/jwt-presets';

interface GeneratorState {
  readonly token: string;
  readonly algorithm: GeneratorAlgorithm;
  readonly signed: boolean;
  readonly secret: string | null;
}

const ALGORITHM_OPTIONS: readonly { value: GeneratorAlgorithm; label: string }[] = [
  { value: 'HS256', label: 'HS256 (HMAC-SHA-256)' },
  { value: 'HS384', label: 'HS384 (HMAC-SHA-384)' },
  { value: 'HS512', label: 'HS512 (HMAC-SHA-512)' },
  { value: 'none', label: 'none (unsigned)' },
];

const LIFETIME_OPTIONS: readonly { value: number; label: string }[] = [
  { value: 60, label: '1 minute' },
  { value: 60 * 15, label: '15 minutes' },
  { value: 60 * 60, label: '1 hour' },
  { value: 60 * 60 * 24, label: '1 day' },
  { value: 60 * 60 * 24 * 7, label: '7 days' },
  { value: 0, label: 'No expiration' },
];

@Component({
  selector: 'jf-generator-page',
  standalone: true,
  imports: [
    CollapsibleSectionComponent,
    FormsModule,
    IconButtonComponent,
    JsonViewerComponent,
    PanelHeaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="mx-auto grid w-full max-w-[1600px] gap-5 px-5 pt-6 pb-12 lg:grid-cols-12">
      <article class="surface-panel flex min-h-[440px] flex-col lg:col-span-6">
        <jf-panel-header
          title="Generator"
          subtitle="Build sample JWTs for local testing"
          accentColor="brand"
        >
          <ng-container slot="badge">BUILD</ng-container>
        </jf-panel-header>

        <div class="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5">
          <div>
            <p class="text-[12px] font-semibold text-text-secondary">Presets</p>
            <div class="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              @for (preset of presets; track preset.id) {
                <button
                  type="button"
                  class="group rounded-lg border bg-surface-2/60 px-3 py-2 text-left text-[12px] transition-colors"
                  [class.border-brand-500]="selectedPresetId() === preset.id"
                  [class.border-border-subtle]="selectedPresetId() !== preset.id"
                  [class.hover:border-border-strong]="selectedPresetId() !== preset.id"
                  (click)="applyPreset(preset.id)"
                >
                  <div class="flex items-center justify-between">
                    <span class="font-semibold text-text-primary">{{ preset.name }}</span>
                    @if (selectedPresetId() === preset.id) {
                      <span class="text-[10px] font-semibold text-brand-400">SELECTED</span>
                    }
                  </div>
                  <p class="mt-0.5 text-[11px] leading-snug text-text-muted">
                    {{ preset.description }}
                  </p>
                </button>
              }
            </div>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label class="flex flex-col gap-1">
              <span class="text-[11px] font-semibold tracking-wide text-text-muted uppercase">
                Algorithm
              </span>
              <select
                class="surface-inset bg-surface-1 px-2.5 py-2 text-[12.5px] text-text-primary focus:outline-none"
                [ngModel]="algorithm()"
                (ngModelChange)="algorithm.set($event)"
              >
                @for (opt of algorithms; track opt.value) {
                  <option [value]="opt.value">{{ opt.label }}</option>
                }
              </select>
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-[11px] font-semibold tracking-wide text-text-muted uppercase">
                Expiration
              </span>
              <select
                class="surface-inset bg-surface-1 px-2.5 py-2 text-[12.5px] text-text-primary focus:outline-none"
                [ngModel]="lifetimeSeconds()"
                (ngModelChange)="lifetimeSeconds.set(+$event)"
              >
                @for (opt of lifetimes; track opt.value) {
                  <option [value]="opt.value">{{ opt.label }}</option>
                }
              </select>
            </label>

            <label class="flex flex-col gap-1">
              <span class="text-[11px] font-semibold tracking-wide text-text-muted uppercase">
                Issuer (optional)
              </span>
              <input
                type="text"
                class="surface-inset bg-surface-1 px-2.5 py-2 text-[12.5px] text-text-primary placeholder:text-text-muted/60 focus:outline-none"
                placeholder="https://issuer.example.com"
                [ngModel]="issuer()"
                (ngModelChange)="issuer.set($event)"
              />
            </label>
            <label class="flex flex-col gap-1">
              <span class="text-[11px] font-semibold tracking-wide text-text-muted uppercase">
                Audience (optional)
              </span>
              <input
                type="text"
                class="surface-inset bg-surface-1 px-2.5 py-2 text-[12.5px] text-text-primary placeholder:text-text-muted/60 focus:outline-none"
                placeholder="jwtforge.dev"
                [ngModel]="audience()"
                (ngModelChange)="audience.set($event)"
              />
            </label>
          </div>

          @if (requiresSecret()) {
            <label class="flex flex-col gap-1">
              <span class="text-[11px] font-semibold tracking-wide text-text-muted uppercase">
                HMAC secret
              </span>
              <div class="flex items-center gap-2">
                <input
                  type="text"
                  class="surface-inset bg-surface-1 px-2.5 py-2 text-mono flex-1 text-[12px] text-text-primary placeholder:text-text-muted/60 focus:outline-none"
                  placeholder="Leave blank to auto-generate a random 32-byte secret"
                  [ngModel]="secret()"
                  (ngModelChange)="secret.set($event)"
                />
                <jf-icon-button ariaLabel="Generate random secret" (pressed)="randomizeSecret()">
                  Random
                </jf-icon-button>
              </div>
            </label>
          }

          <label class="flex flex-col gap-1">
            <span class="text-[11px] font-semibold tracking-wide text-text-muted uppercase">
              Payload (JSON)
            </span>
            <textarea
              rows="9"
              spellcheck="false"
              class="text-mono surface-inset resize-none bg-surface-1 px-3 py-2 text-[12.5px] leading-relaxed text-text-primary placeholder:text-text-muted/60 focus:outline-none"
              [class.border-danger-500]="payloadError() !== null"
              [ngModel]="payloadText()"
              (ngModelChange)="payloadText.set($event)"
            ></textarea>
            @if (payloadError(); as msg) {
              <p class="text-[11px] text-danger-400">{{ msg }}</p>
            }
          </label>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-[11px] text-text-muted">
              Tokens generated here are <strong class="text-warning-400">for testing only</strong> —
              never use them with production systems.
            </p>
            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-md bg-brand-500 px-3 py-2 text-[12.5px] font-semibold text-white shadow-elevated transition-colors hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-50"
              [disabled]="payloadError() !== null || generating()"
              (click)="generate()"
            >
              @if (generating()) {
                <svg
                  class="h-3.5 w-3.5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="M21 12a9 9 0 1 1-9-9" />
                </svg>
              } @else {
                <svg
                  class="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2v6m0 8v6M2 12h6m8 0h6M5 5l4 4m6 6 4 4M5 19l4-4m6-6 4-4" />
                </svg>
              }
              Generate token
            </button>
          </div>
        </div>
      </article>

      <article class="surface-panel flex min-h-[440px] flex-col lg:col-span-6">
        <jf-panel-header title="Generated Token" [subtitle]="resultSubtitle()" accentColor="info">
          <ng-container slot="badge">RESULT</ng-container>
        </jf-panel-header>

        <div class="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pb-5">
          @if (result(); as r) {
            <p
              class="flex items-start gap-2 rounded-md border border-warning-500/30 bg-warning-500/8 px-3 py-2 text-[11.5px] text-warning-400"
              role="note"
            >
              <svg
                class="mt-px h-3.5 w-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M12 9v4m0 4h.01" />
                <path d="M10.3 3.86a2 2 0 0 1 3.4 0l8.1 14a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3Z" />
              </svg>
              This is a mock token for local testing. Do not use it with real systems.
            </p>

            <jf-collapsible-section title="Encoded JWT" accentColor="brand">
              <jf-icon-button slot="actions" ariaLabel="Copy token" (pressed)="copyToken(r.token)">
                @if (copyState() === 'token') {
                  <span class="text-success-400">Copied</span>
                } @else {
                  <span>Copy</span>
                }
              </jf-icon-button>
              <code
                class="text-mono block max-h-32 overflow-auto rounded-md bg-surface-1 px-3 py-2 text-[12px] break-all text-text-secondary"
              >
                {{ r.token }}
              </code>
            </jf-collapsible-section>

            @if (r.secret) {
              <jf-collapsible-section title="Signing secret" accentColor="warning">
                <jf-icon-button
                  slot="actions"
                  ariaLabel="Copy secret"
                  (pressed)="copySecret(r.secret!)"
                >
                  @if (copyState() === 'secret') {
                    <span class="text-success-400">Copied</span>
                  } @else {
                    <span>Copy</span>
                  }
                </jf-icon-button>
                <code
                  class="text-mono block overflow-auto rounded-md bg-surface-1 px-3 py-2 text-[12px] break-all text-text-secondary"
                >
                  {{ r.secret }}
                </code>
              </jf-collapsible-section>
            }

            <jf-collapsible-section title="Inspector preview" accentColor="info">
              <jf-json-viewer [value]="previewPayload()" />
            </jf-collapsible-section>

            <button
              type="button"
              class="self-start rounded-md border border-border-subtle bg-surface-2 px-3 py-2 text-[12px] font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
              (click)="openInInspector(r.token)"
            >
              Open in inspector →
            </button>
          } @else {
            <p class="rounded-md bg-surface-2/40 px-3 py-2 text-[12px] text-text-muted">
              Configure a payload and press
              <strong class="text-text-primary">Generate token</strong> to produce a sample JWT.
            </p>
          }
        </div>
      </article>
    </section>
  `,
})
export class GeneratorPage {
  protected readonly presets = JWT_PRESETS;
  protected readonly algorithms = ALGORITHM_OPTIONS;
  protected readonly lifetimes = LIFETIME_OPTIONS;

  private readonly router = inject(Router);
  private readonly workspace = inject(JwtWorkspaceService);
  private readonly toast = inject(ToastService);

  protected readonly selectedPresetId = signal<string>(JWT_PRESETS[0].id);
  protected readonly algorithm = signal<GeneratorAlgorithm>('HS256');
  protected readonly lifetimeSeconds = signal<number>(60 * 60);
  protected readonly issuer = signal<string>('');
  protected readonly audience = signal<string>('');
  protected readonly secret = signal<string>('');
  protected readonly payloadText = signal<string>(this.serializePreset(JWT_PRESETS[0].payload));
  protected readonly generating = signal<boolean>(false);
  protected readonly result = signal<GeneratorState | null>(null);
  protected readonly copyState = signal<'token' | 'secret' | null>(null);
  private copyResetHandle: ReturnType<typeof setTimeout> | null = null;

  protected readonly requiresSecret = computed<boolean>(() => this.algorithm() !== 'none');

  protected readonly payloadError = computed<string | null>(() => {
    const text = this.payloadText().trim();
    if (text.length === 0) {
      return 'Payload cannot be empty.';
    }
    try {
      const value = JSON.parse(text) as unknown;
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return 'Payload must be a JSON object.';
      }
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'Invalid JSON.';
    }
  });

  protected readonly previewPayload = computed<unknown>(() => {
    if (this.payloadError() !== null) {
      return {};
    }
    try {
      return JSON.parse(this.payloadText()) as unknown;
    } catch {
      return {};
    }
  });

  protected readonly resultSubtitle = computed<string>(() => {
    const r = this.result();
    if (!r) {
      return 'Configure & press generate';
    }
    return r.signed ? `Signed with ${r.algorithm}` : 'Unsigned ("alg":"none")';
  });

  protected applyPreset(id: string): void {
    const preset = JWT_PRESETS.find((p) => p.id === id);
    if (!preset) {
      return;
    }
    this.selectedPresetId.set(id);
    this.payloadText.set(this.serializePreset(preset.payload));
    if (typeof preset.payload['iss'] === 'string') {
      this.issuer.set(preset.payload['iss'] as string);
    }
    const aud = preset.payload['aud'];
    if (typeof aud === 'string') {
      this.audience.set(aud);
    } else if (Array.isArray(aud) && aud.length > 0 && typeof aud[0] === 'string') {
      this.audience.set(aud[0] as string);
    }
  }

  protected randomizeSecret(): void {
    this.secret.set(generateSecret(32));
  }

  protected async generate(): Promise<void> {
    if (this.payloadError() !== null) {
      return;
    }
    this.generating.set(true);
    try {
      const payload = JSON.parse(this.payloadText()) as Record<string, JwtClaimValue>;
      const result = await generateJwt({
        payload,
        algorithm: this.algorithm(),
        lifetimeSeconds: this.lifetimeSeconds(),
        issuer: this.issuer().trim() || undefined,
        audience: this.audience().trim() || undefined,
        secret: this.secret().trim() || undefined,
      });
      this.result.set({
        token: result.token,
        algorithm: result.algorithm,
        signed: result.signed,
        secret: result.secret,
      });
      if (result.secret) {
        this.secret.set(result.secret);
      }
      this.toast.show('Token generated');
    } catch (error) {
      this.result.set(null);
      this.toast.show(error instanceof Error ? error.message : 'Token generation failed.', 'error');
    } finally {
      this.generating.set(false);
    }
  }

  protected openInInspector(token: string): void {
    this.workspace.setInput(token);
    this.toast.show('Loaded into inspector', 'info');
    void this.router.navigate(['/']);
  }

  protected copyToken(token: string): void {
    void this.copyTo('token', token);
  }

  protected copySecret(secret: string): void {
    void this.copyTo('secret', secret);
  }

  private async copyTo(kind: 'token' | 'secret', value: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      this.toast.show('Could not copy to clipboard.', 'error');
      return;
    }
    this.copyState.set(kind);
    this.toast.show(kind === 'token' ? 'Token copied' : 'Secret copied');
    if (this.copyResetHandle !== null) {
      clearTimeout(this.copyResetHandle);
    }
    this.copyResetHandle = setTimeout(() => this.copyState.set(null), 1400);
  }

  private serializePreset(payload: Record<string, unknown>): string {
    return JSON.stringify(payload, null, 2);
  }
}
