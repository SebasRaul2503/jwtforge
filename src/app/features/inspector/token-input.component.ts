import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { JwtWorkspaceService } from '@services/jwt-workspace.service';
import { ToastService } from '@services/toast.service';
import { IconButtonComponent } from '@shared/ui/icon-button.component';

@Component({
  selector: 'jf-token-input',
  standalone: true,
  imports: [IconButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-1 flex-col gap-3 px-5 pb-5">
      <div class="flex items-center justify-between gap-2">
        <p class="text-[11.5px] text-text-muted">
          Paste an encoded JWT. Decoded entirely in your browser.
        </p>
        <div class="flex items-center gap-1.5">
          <jf-icon-button
            ariaLabel="Paste from clipboard"
            tone="neutral"
            (pressed)="pasteFromClipboard()"
          >
            <svg
              class="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="3" width="6" height="3" rx="1" />
              <path
                d="M9 4.5H6a2 2 0 0 0-2 2V20a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-3"
              />
            </svg>
            Paste
          </jf-icon-button>
          <jf-icon-button
            ariaLabel="Copy token to clipboard"
            tone="neutral"
            [disabled]="!hasInput()"
            (pressed)="copyToClipboard()"
          >
            <svg
              class="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15V5a2 2 0 0 1 2-2h10" />
            </svg>
            @if (justCopied()) {
              <span class="text-success-400">Copied</span>
            } @else {
              <span>Copy</span>
            }
          </jf-icon-button>
          <jf-icon-button
            ariaLabel="Clear input"
            tone="danger"
            [disabled]="!hasInput()"
            (pressed)="clear()"
          >
            <svg
              class="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"
              />
            </svg>
            Clear
          </jf-icon-button>
        </div>
      </div>

      <div
        class="surface-inset relative flex-1 overflow-hidden transition-colors"
        [class.border-danger-500]="errorMessage() !== null"
        [class.shadow-floating]="false"
      >
        <textarea
          #editor
          [value]="rawInput()"
          (input)="onInput($event)"
          spellcheck="false"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
          aria-label="JWT token"
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4f"
          class="text-mono block h-full min-h-[260px] w-full resize-none bg-transparent px-4 py-3.5 text-[12.5px] leading-relaxed break-all whitespace-pre-wrap text-text-primary placeholder:text-text-muted/60 focus:outline-none"
        ></textarea>

        @if (segmentCount() > 0 && errorMessage() === null) {
          <div
            class="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-border-subtle/80 bg-surface-2/70 px-3 py-1.5 text-[10.5px] font-medium tracking-wide text-text-muted uppercase backdrop-blur"
          >
            <div class="flex items-center gap-3">
              <span class="text-info-400">Header</span>
              <span aria-hidden="true">·</span>
              <span class="text-brand-400">Payload</span>
              <span aria-hidden="true">·</span>
              <span class="text-warning-400">Signature</span>
            </div>
            <span class="text-text-muted">{{ byteSize() }} bytes</span>
          </div>
        }
      </div>

      @if (errorMessage(); as msg) {
        <p
          class="flex items-start gap-2 rounded-md border border-danger-500/30 bg-danger-500/8 px-3 py-2 text-[12px] text-danger-400"
          role="alert"
        >
          <svg
            class="mt-px h-3.5 w-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16h.01" />
          </svg>
          {{ msg }}
        </p>
      } @else if (hasInput()) {
        <p class="text-[11.5px] text-success-400">
          Token decoded successfully. Inspecting locally — no network calls.
        </p>
      } @else {
        <p class="flex items-center gap-1.5 text-[11.5px] text-text-muted">
          <span>Tip: press</span>
          <kbd
            class="text-mono inline-flex items-center gap-0.5 rounded border border-border-subtle bg-surface-2 px-1.5 py-0.5 text-[10px] text-text-secondary"
          >
            ⌘ K
          </kbd>
          <span>or</span>
          <kbd
            class="text-mono inline-flex items-center gap-0.5 rounded border border-border-subtle bg-surface-2 px-1.5 py-0.5 text-[10px] text-text-secondary"
          >
            Ctrl K
          </kbd>
          <span>to focus the editor.</span>
        </p>
      }
    </div>
  `,
})
export class TokenInputComponent {
  private readonly workspace = inject(JwtWorkspaceService);
  private readonly toast = inject(ToastService);
  private readonly editorRef = viewChild<ElementRef<HTMLTextAreaElement>>('editor');
  private readonly _justCopied = signal<boolean>(false);
  private copyResetHandle: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    const handler = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        this.editorRef()?.nativeElement.focus();
        this.editorRef()?.nativeElement.select();
      }
    };
    window.addEventListener('keydown', handler);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('keydown', handler));
  }

  protected readonly rawInput = this.workspace.rawInput;
  protected readonly hasInput = this.workspace.hasInput;
  protected readonly justCopied = this._justCopied.asReadonly();

  protected readonly errorMessage = computed<string | null>(() => {
    const result = this.workspace.validation();
    if (!result || result.ok) {
      return null;
    }
    return result.error.message;
  });

  protected readonly segmentCount = computed<number>(() => {
    const v = this.rawInput().trim();
    return v.length === 0 ? 0 : v.split('.').length;
  });

  protected readonly byteSize = computed<number>(() => {
    const result = this.workspace.validation();
    if (result?.ok) {
      return result.token.byteSize;
    }
    return new TextEncoder().encode(this.rawInput()).byteLength;
  });

  protected onInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.workspace.setInput(target.value);
  }

  protected clear(): void {
    this.workspace.clear();
    queueMicrotask(() => this.editorRef()?.nativeElement.focus());
  }

  protected async pasteFromClipboard(): Promise<void> {
    try {
      const text = await navigator.clipboard.readText();
      this.workspace.setInput(text.trim());
      queueMicrotask(() => this.editorRef()?.nativeElement.focus());
    } catch {
      this.toast.show('Clipboard access was blocked by the browser.', 'error');
      this.editorRef()?.nativeElement.focus();
    }
  }

  protected async copyToClipboard(): Promise<void> {
    const value = this.rawInput();
    if (value.length === 0) {
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback: select the textarea so the user can copy manually.
      this.editorRef()?.nativeElement.select();
      this.toast.show('Token selected for manual copy.', 'info');
      return;
    }
    this._justCopied.set(true);
    this.toast.show('Token copied to clipboard');
    if (this.copyResetHandle !== null) {
      clearTimeout(this.copyResetHandle);
    }
    this.copyResetHandle = setTimeout(() => this._justCopied.set(false), 1400);
  }
}
