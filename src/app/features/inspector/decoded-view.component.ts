import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { JwtWorkspaceService } from '@services/jwt-workspace.service';
import { ToastService } from '@services/toast.service';
import { CollapsibleSectionComponent } from '@shared/ui/collapsible-section.component';
import { EmptyPanelComponent } from '@shared/ui/empty-panel.component';
import { IconButtonComponent } from '@shared/ui/icon-button.component';
import { JsonViewerComponent } from '@shared/ui/json-viewer.component';
import { safeStringify } from '@utils/json-highlight';

@Component({
  selector: 'jf-decoded-view',
  standalone: true,
  imports: [
    CollapsibleSectionComponent,
    EmptyPanelComponent,
    IconButtonComponent,
    JsonViewerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (workspace.token(); as token) {
      <div class="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pb-5">
        <jf-collapsible-section
          title="Header"
          [caption]="'alg=' + token.header.alg"
          accentColor="info"
        >
          <jf-icon-button slot="actions" ariaLabel="Copy header JSON" (pressed)="copy('header')">
            @if (copiedSegment() === 'header') {
              <span class="text-success-400">Copied</span>
            } @else {
              <span>Copy</span>
            }
          </jf-icon-button>
          <jf-json-viewer [value]="token.header" />
        </jf-collapsible-section>

        <jf-collapsible-section
          title="Payload"
          [caption]="claimCount() + ' claims'"
          accentColor="brand"
        >
          <jf-icon-button slot="actions" ariaLabel="Copy payload JSON" (pressed)="copy('payload')">
            @if (copiedSegment() === 'payload') {
              <span class="text-success-400">Copied</span>
            } @else {
              <span>Copy</span>
            }
          </jf-icon-button>
          <jf-json-viewer [value]="token.payload" />
        </jf-collapsible-section>

        <jf-collapsible-section
          title="Signature"
          [caption]="signatureCaption()"
          accentColor="warning"
          [initiallyOpen]="false"
        >
          <jf-icon-button
            slot="actions"
            ariaLabel="Copy signature segment"
            [disabled]="signatureSegment().length === 0"
            (pressed)="copy('signature')"
          >
            @if (copiedSegment() === 'signature') {
              <span class="text-success-400">Copied</span>
            } @else {
              <span>Copy</span>
            }
          </jf-icon-button>

          @if (signatureSegment().length === 0) {
            <p class="text-[12px] text-text-muted">
              No signature is present — this token is unsigned ("alg":"none" or empty signature).
            </p>
          } @else {
            <div class="space-y-2">
              <p class="text-[11.5px] text-text-muted">
                Signature is opaque without the issuing key. JWTForge displays the raw bytes only.
              </p>
              <code
                class="text-mono block max-h-32 overflow-auto rounded-md bg-surface-1 px-3 py-2 text-[12px] break-all text-text-secondary"
              >
                {{ signatureSegment() }}
              </code>
              <dl class="grid grid-cols-2 gap-x-4 gap-y-1 text-[11.5px] text-text-muted">
                <dt>Hex</dt>
                <dd class="text-mono truncate text-text-secondary">{{ shortHex() }}</dd>
                <dt>Length</dt>
                <dd class="text-mono text-text-secondary">{{ signatureSegment().length }} chars</dd>
              </dl>
            </div>
          }
        </jf-collapsible-section>
      </div>
    } @else {
      <div class="flex flex-1 items-center justify-center px-5 pb-5">
        <jf-empty-panel
          icon="braces"
          title="Nothing to decode yet"
          description="Header and payload will render here as soon as a valid token is provided."
        />
      </div>
    }
  `,
})
export class DecodedViewComponent {
  protected readonly workspace = inject(JwtWorkspaceService);
  private readonly toast = inject(ToastService);

  private readonly _copiedSegment = signal<'header' | 'payload' | 'signature' | null>(null);
  protected readonly copiedSegment = this._copiedSegment.asReadonly();
  private copyResetHandle: ReturnType<typeof setTimeout> | null = null;

  protected readonly claimCount = computed<number>(() => {
    const payload = this.workspace.token()?.payload;
    return payload ? Object.keys(payload).length : 0;
  });

  protected readonly signatureSegment = computed<string>(
    () => this.workspace.token()?.segments.signatureSegment ?? '',
  );

  protected readonly signatureCaption = computed<string>(() => {
    const len = this.signatureSegment().length;
    return len === 0 ? 'unsigned' : `${len} chars`;
  });

  protected readonly shortHex = computed<string>(() => {
    const hex = this.workspace.token()?.signatureHex ?? '';
    if (hex.length === 0) {
      return '—';
    }
    if (hex.length <= 24) {
      return hex;
    }
    return `${hex.slice(0, 16)}…${hex.slice(-8)}`;
  });

  protected async copy(segment: 'header' | 'payload' | 'signature'): Promise<void> {
    const token = this.workspace.token();
    if (!token) {
      return;
    }
    let payload: string;
    if (segment === 'signature') {
      payload = token.segments.signatureSegment;
    } else {
      payload = safeStringify(token[segment], 2) ?? '';
    }
    if (payload.length === 0) {
      return;
    }
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      this.toast.show('Could not copy to clipboard.', 'error');
      return;
    }
    this._copiedSegment.set(segment);
    this.toast.show(`${capitalize(segment)} copied to clipboard`);
    if (this.copyResetHandle !== null) {
      clearTimeout(this.copyResetHandle);
    }
    this.copyResetHandle = setTimeout(() => this._copiedSegment.set(null), 1400);
  }
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
