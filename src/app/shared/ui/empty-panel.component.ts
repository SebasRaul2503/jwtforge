import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type EmptyPanelIcon = 'paste' | 'braces' | 'shield' | 'spark';

@Component({
  selector: 'jf-empty-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-[280px] flex-col items-center text-center">
      <span
        class="mb-3 grid h-11 w-11 place-items-center rounded-xl border border-border-subtle bg-surface-2 text-text-secondary shadow-elevated"
      >
        @switch (icon()) {
          @case ('paste') {
            <svg
              viewBox="0 0 24 24"
              class="h-5 w-5"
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
              <path d="M8 12h8M8 16h5" />
            </svg>
          }
          @case ('braces') {
            <svg
              viewBox="0 0 24 24"
              class="h-5 w-5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M8 3a2 2 0 0 0-2 2v3a3 3 0 0 1-3 3 3 3 0 0 1 3 3v3a2 2 0 0 0 2 2" />
              <path d="M16 3a2 2 0 0 1 2 2v3a3 3 0 0 0 3 3 3 3 0 0 0-3 3v3a2 2 0 0 1-2 2" />
            </svg>
          }
          @case ('shield') {
            <svg
              viewBox="0 0 24 24"
              class="h-5 w-5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          }
          @case ('spark') {
            <svg
              viewBox="0 0 24 24"
              class="h-5 w-5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
              <path d="m5.6 5.6 2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />
            </svg>
          }
        }
      </span>
      <h3 class="text-[13px] font-semibold tracking-tight text-text-primary">{{ title() }}</h3>
      <p class="mt-1 text-[12px] leading-relaxed text-text-muted">{{ description() }}</p>
    </div>
  `,
})
export class EmptyPanelComponent {
  readonly icon = input<EmptyPanelIcon>('spark');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
