import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import type { SecurityWarning, SecurityWarningSeverity } from '@models/jwt';
import { JwtWorkspaceService } from '@services/jwt-workspace.service';

interface SeverityStyle {
  readonly label: string;
  readonly chip: string;
  readonly dot: string;
  readonly icon: string;
}

const SEVERITY_STYLES: Record<SecurityWarningSeverity, SeverityStyle> = {
  critical: {
    label: 'Critical',
    chip: 'bg-danger-500/12 text-danger-400 ring-danger-500/25',
    dot: 'bg-danger-500',
    icon: 'M12 9v4m0 4h.01M10.3 3.86a2 2 0 0 1 3.4 0l8.1 14a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3Z',
  },
  warning: {
    label: 'Warning',
    chip: 'bg-warning-500/12 text-warning-400 ring-warning-500/25',
    dot: 'bg-warning-500',
    icon: 'M12 9v4m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  },
  info: {
    label: 'Info',
    chip: 'bg-info-500/12 text-info-400 ring-info-500/25',
    dot: 'bg-info-500',
    icon: 'M12 16v-4m0-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  },
};

interface SeverityCount {
  readonly severity: SecurityWarningSeverity;
  readonly count: number;
}

@Component({
  selector: 'jf-security-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col gap-3" aria-label="Security analysis">
      <header class="flex items-center justify-between gap-2">
        <h3 class="text-[12px] font-semibold tracking-tight text-text-primary">
          Security analysis
        </h3>
        <div class="flex items-center gap-1">
          @for (item of severityCounts(); track item.severity) {
            <span
              class="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ring-1 ring-inset"
              [class]="styleFor(item.severity).chip"
              [attr.title]="item.count + ' ' + styleFor(item.severity).label + ' finding(s)'"
            >
              <span class="h-1 w-1 rounded-full" [class]="styleFor(item.severity).dot"></span>
              {{ item.count }}
            </span>
          }
        </div>
      </header>

      @if (warnings().length === 0) {
        <p
          class="flex items-start gap-2 rounded-md border border-success-500/30 bg-success-500/8 px-3 py-2 text-[12px] text-success-400"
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
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          No heuristics flagged this token. Standard claims look reasonable.
        </p>
      } @else {
        <ul class="space-y-2" role="list">
          @for (warning of warnings(); track warning.id) {
            <li
              class="rounded-md border border-border-subtle/70 bg-surface-2/60 p-3"
              [attr.aria-label]="styleFor(warning.severity).label + ': ' + warning.title"
            >
              <div class="flex items-start gap-2.5">
                <span
                  class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded ring-1 ring-inset"
                  [class]="styleFor(warning.severity).chip"
                >
                  <svg
                    class="h-3 w-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path [attr.d]="styleFor(warning.severity).icon" />
                  </svg>
                </span>
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-baseline gap-x-2">
                    <p class="text-[12px] font-semibold text-text-primary">
                      {{ warning.title }}
                    </p>
                    <span
                      class="rounded-full px-1.5 py-px text-[9.5px] font-semibold tracking-widest uppercase ring-1 ring-inset"
                      [class]="styleFor(warning.severity).chip"
                    >
                      {{ styleFor(warning.severity).label }}
                    </span>
                  </div>
                  <p class="mt-1 text-[11.5px] leading-relaxed text-text-secondary">
                    {{ warning.description }}
                  </p>
                  @if (warning.recommendation) {
                    <p class="mt-1.5 text-[11px] leading-relaxed text-text-muted">
                      <span class="font-medium text-text-secondary">Suggested:</span>
                      {{ warning.recommendation }}
                    </p>
                  }
                </div>
              </div>
            </li>
          }
        </ul>
      }

      <p
        class="flex items-center gap-1.5 rounded-md bg-surface-2/40 px-2.5 py-1.5 text-[10.5px] text-text-muted"
      >
        <svg
          class="h-3 w-3"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 11v6m0-9h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        Analysis runs locally. JWTForge does not transmit your token anywhere.
      </p>
    </section>
  `,
})
export class SecurityViewComponent {
  private readonly workspace = inject(JwtWorkspaceService);

  protected readonly warnings = computed<SecurityWarning[]>(() => {
    const list = this.workspace.warnings();
    const order: Record<SecurityWarningSeverity, number> = {
      critical: 0,
      warning: 1,
      info: 2,
    };
    return [...list].sort((a, b) => order[a.severity] - order[b.severity]);
  });

  protected readonly severityCounts = computed<SeverityCount[]>(() => {
    const counts: Record<SecurityWarningSeverity, number> = { critical: 0, warning: 0, info: 0 };
    for (const w of this.workspace.warnings()) {
      counts[w.severity] += 1;
    }
    return (Object.keys(counts) as SecurityWarningSeverity[])
      .filter((s) => counts[s] > 0)
      .map((severity) => ({ severity, count: counts[severity] }));
  });

  protected styleFor(severity: SecurityWarningSeverity): SeverityStyle {
    return SEVERITY_STYLES[severity];
  }
}
