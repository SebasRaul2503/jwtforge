import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type IconButtonTone = 'neutral' | 'brand' | 'danger';

@Component({
  selector: 'jf-icon-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      [attr.aria-label]="ariaLabel()"
      [attr.title]="ariaLabel()"
      [disabled]="disabled()"
      (click)="pressed.emit()"
      class="group inline-flex h-7 items-center gap-1.5 rounded-md border border-border-subtle/80 bg-surface-2/70 px-2 text-[11.5px] font-medium text-text-secondary transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      [class.hover:border-border-strong]="!disabled()"
      [class.hover:text-text-primary]="tone() === 'neutral' && !disabled()"
      [class.hover:bg-brand-500]="tone() === 'brand' && !disabled()"
      [class.hover:text-white]="tone() === 'brand' && !disabled()"
      [class.hover:border-brand-500]="tone() === 'brand' && !disabled()"
      [class.hover:bg-danger-500]="tone() === 'danger' && !disabled()"
      [class.hover:text-white]="tone() === 'danger' && !disabled()"
      [class.hover:border-danger-500]="tone() === 'danger' && !disabled()"
    >
      <ng-content />
    </button>
  `,
})
export class IconButtonComponent {
  readonly ariaLabel = input.required<string>();
  readonly tone = input<IconButtonTone>('neutral');
  readonly disabled = input<boolean>(false);
  readonly pressed = output<void>();
}
