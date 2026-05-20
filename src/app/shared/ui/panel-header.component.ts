import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type PanelAccent = 'brand' | 'info' | 'warning' | 'success' | 'danger';

const ACCENT_CLASSES: Record<PanelAccent, string> = {
  brand: 'bg-brand-500/15 text-brand-400 ring-brand-500/20',
  info: 'bg-info-500/15 text-info-400 ring-info-500/20',
  warning: 'bg-warning-500/15 text-warning-400 ring-warning-500/20',
  success: 'bg-success-500/15 text-success-400 ring-success-500/20',
  danger: 'bg-danger-500/15 text-danger-400 ring-danger-500/20',
};

@Component({
  selector: 'jf-panel-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="flex items-start justify-between gap-4 border-b border-border-subtle/80 px-5 pt-4 pb-3.5"
    >
      <div class="min-w-0">
        <h2 class="truncate text-[13px] font-semibold tracking-tight text-text-primary">
          {{ title() }}
        </h2>
        @if (subtitle()) {
          <p class="mt-0.5 truncate text-[12px] text-text-muted">{{ subtitle() }}</p>
        }
      </div>
      <span
        class="inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] uppercase ring-1 ring-inset"
        [class]="badgeClass()"
      >
        <ng-content select="[slot=badge]" />
      </span>
    </header>
  `,
})
export class PanelHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly accentColor = input<PanelAccent>('brand');

  protected readonly badgeClass = computed<string>(() => ACCENT_CLASSES[this.accentColor()]);
}
