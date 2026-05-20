import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { type Toast, ToastService } from '@services/toast.service';

const KIND_STYLES: Record<Toast['kind'], { ring: string; icon: string; svg: string }> = {
  success: {
    ring: 'ring-success-500/30 bg-success-500/8 text-success-400',
    icon: 'text-success-400',
    svg: 'M20 6 9 17l-5-5',
  },
  info: {
    ring: 'ring-info-500/30 bg-info-500/8 text-info-400',
    icon: 'text-info-400',
    svg: 'M12 16v-4m0-4h.01',
  },
  error: {
    ring: 'ring-danger-500/30 bg-danger-500/8 text-danger-400',
    icon: 'text-danger-400',
    svg: 'M12 9v4m0 4h.01',
  },
};

@Component({
  selector: 'jf-toast-viewport',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:right-4 sm:left-auto sm:px-0"
      role="status"
      aria-live="polite"
    >
      @for (toast of toasts(); track toast.id) {
        <div
          class="jf-toast pointer-events-auto inline-flex max-w-sm items-start gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] font-medium shadow-floating ring-1 ring-inset backdrop-blur-md"
          [class]="kindClasses(toast).ring"
        >
          <span
            class="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-current/10"
            [class]="kindClasses(toast).icon"
          >
            <svg
              class="h-3 w-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.25"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path [attr.d]="kindClasses(toast).svg" />
            </svg>
          </span>
          <span>{{ toast.message }}</span>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .jf-toast {
        animation: jf-toast-in 180ms cubic-bezier(0.2, 0.7, 0.2, 1);
      }
      @keyframes jf-toast-in {
        from {
          opacity: 0;
          transform: translateY(8px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `,
  ],
})
export class ToastViewportComponent {
  private readonly toastService = inject(ToastService);
  protected readonly toasts = this.toastService.toasts;

  protected kindClasses(toast: Toast): (typeof KIND_STYLES)[Toast['kind']] {
    return KIND_STYLES[toast.kind];
  }
}
