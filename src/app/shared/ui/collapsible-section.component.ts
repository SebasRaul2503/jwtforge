import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import type { PanelAccent } from './panel-header.component';

const ACCENT_DOT: Record<PanelAccent, string> = {
  brand: 'bg-brand-400',
  info: 'bg-info-400',
  warning: 'bg-warning-400',
  success: 'bg-success-400',
  danger: 'bg-danger-400',
};

@Component({
  selector: 'jf-collapsible-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="surface-inset overflow-hidden">
      <header class="flex items-center justify-between gap-3 px-3.5 py-2.5">
        <button
          type="button"
          class="flex flex-1 items-center gap-2.5 text-left"
          [attr.aria-expanded]="open()"
          (click)="toggle()"
        >
          <span
            class="inline-flex h-1.5 w-1.5 shrink-0 rounded-full"
            [class]="dotClass()"
            aria-hidden="true"
          ></span>
          <span class="text-[12px] font-semibold tracking-tight text-text-primary">
            {{ title() }}
          </span>
          @if (caption(); as cap) {
            <span class="text-mono text-[10.5px] text-text-muted">{{ cap }}</span>
          }
        </button>
        <div class="flex items-center gap-1">
          <ng-content select="[slot=actions]" />
          <button
            type="button"
            class="grid h-6 w-6 place-items-center rounded text-text-muted transition-colors hover:bg-surface-3 hover:text-text-primary"
            [attr.aria-label]="open() ? 'Collapse ' + title() : 'Expand ' + title()"
            (click)="toggle()"
          >
            <svg
              class="h-3 w-3 transition-transform"
              [class.rotate-180]="!open()"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </header>
      @if (open()) {
        <div class="border-t border-border-subtle/70 bg-surface-1/40 px-3.5 pt-3 pb-3.5">
          <ng-content />
        </div>
      }
    </section>
  `,
})
export class CollapsibleSectionComponent {
  readonly title = input.required<string>();
  readonly caption = input<string>('');
  readonly accentColor = input<PanelAccent>('info');
  readonly initiallyOpen = input<boolean>(true);

  private readonly _open = signal<boolean>(true);
  protected readonly open = this._open.asReadonly();
  protected readonly dotClass = computed<string>(() => ACCENT_DOT[this.accentColor()]);

  ngOnInit(): void {
    this._open.set(this.initiallyOpen());
  }

  protected toggle(): void {
    this._open.update((v) => !v);
  }
}
