import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import type { TimelinePhase } from '@models/jwt';
import { JwtWorkspaceService } from '@services/jwt-workspace.service';

interface PhaseStyle {
  readonly label: string;
  readonly dot: string;
  readonly chip: string;
  readonly description: string;
}

const PHASE_STYLES: Record<TimelinePhase, PhaseStyle> = {
  active: {
    label: 'Active',
    dot: 'bg-success-500',
    chip: 'bg-success-500/15 text-success-400 ring-success-500/20',
    description: 'Within the validity window.',
  },
  expired: {
    label: 'Expired',
    dot: 'bg-danger-500',
    chip: 'bg-danger-500/15 text-danger-400 ring-danger-500/20',
    description: 'Past the expiration timestamp.',
  },
  'pre-active': {
    label: 'Pre-active',
    dot: 'bg-warning-500',
    chip: 'bg-warning-500/15 text-warning-400 ring-warning-500/20',
    description: 'Not yet within the "nbf" window.',
  },
  unknown: {
    label: 'No lifetime',
    dot: 'bg-text-muted',
    chip: 'bg-surface-3 text-text-secondary ring-border-subtle',
    description: 'Token has no temporal claims to reason about.',
  },
};

@Component({
  selector: 'jf-timeline-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (workspace.timeline(); as t) {
      <div class="flex flex-col gap-4">
        <div class="flex items-center justify-between gap-3">
          <span
            class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10.5px] font-semibold tracking-[0.08em] uppercase ring-1 ring-inset"
            [class]="phaseStyle().chip"
          >
            <span class="h-1.5 w-1.5 rounded-full" [class]="phaseStyle().dot"></span>
            {{ phaseStyle().label }}
          </span>
          <span class="text-[11px] text-text-muted">{{ phaseStyle().description }}</span>
        </div>

        @if (t.progress !== null) {
          <div>
            <div
              class="relative h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
              role="progressbar"
              [attr.aria-valuemin]="0"
              [attr.aria-valuemax]="100"
              [attr.aria-valuenow]="progressPercent()"
              [attr.aria-label]="'Token lifetime ' + progressPercent() + '%'"
            >
              <div
                class="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500 ease-out"
                [class]="barColor()"
                [style.width.%]="progressPercent()"
              ></div>
            </div>
            <div class="mt-2 flex items-center justify-between text-[10.5px] text-text-muted">
              <span class="uppercase">Issued</span>
              <span class="uppercase">Expires</span>
            </div>
          </div>
        } @else {
          <p class="rounded-md bg-surface-3/40 px-3 py-2 text-[11.5px] text-text-muted">
            Add "iat" and "exp" claims to see a lifetime track.
          </p>
        }

        <dl class="space-y-2">
          @for (row of momentRows(); track row.key) {
            <div
              class="flex items-baseline justify-between gap-3 rounded-md border border-border-subtle/60 bg-surface-2/50 px-3 py-2"
            >
              <dt class="flex items-center gap-2">
                <span class="h-1 w-1 rounded-full" [class]="row.dot"></span>
                <span class="text-[11px] font-semibold tracking-tight text-text-secondary">
                  {{ row.label }}
                </span>
              </dt>
              <dd class="text-right">
                <div class="text-mono text-[11.5px] text-text-primary">{{ row.iso }}</div>
                <div class="text-[10.5px] text-text-muted">{{ row.relative }}</div>
              </dd>
            </div>
          }
        </dl>
      </div>
    }
  `,
})
export class TimelineViewComponent {
  protected readonly workspace = inject(JwtWorkspaceService);

  protected readonly phaseStyle = computed<PhaseStyle>(() => {
    const phase = this.workspace.timeline()?.phase ?? 'unknown';
    return PHASE_STYLES[phase];
  });

  protected readonly progressPercent = computed<number>(() =>
    Math.round((this.workspace.timeline()?.progress ?? 0) * 100),
  );

  protected readonly barColor = computed<string>(() => {
    const phase = this.workspace.timeline()?.phase ?? 'unknown';
    switch (phase) {
      case 'active':
        return 'bg-gradient-to-r from-success-500 to-info-400';
      case 'expired':
        return 'bg-danger-500';
      case 'pre-active':
        return 'bg-warning-500';
      default:
        return 'bg-text-muted';
    }
  });

  protected readonly momentRows = computed(() => {
    const t = this.workspace.timeline();
    if (!t) {
      return [] as readonly {
        key: string;
        label: string;
        iso: string;
        relative: string;
        dot: string;
      }[];
    }
    const rows: { key: string; label: string; iso: string; relative: string; dot: string }[] = [];
    if (t.issuedAt) {
      rows.push({
        key: 'iat',
        label: 'Issued at',
        iso: t.issuedAt.iso,
        relative: t.issuedAt.relative,
        dot: 'bg-info-400',
      });
    }
    if (t.notBefore) {
      rows.push({
        key: 'nbf',
        label: 'Not before',
        iso: t.notBefore.iso,
        relative: t.notBefore.relative,
        dot: 'bg-warning-400',
      });
    }
    rows.push({
      key: 'now',
      label: 'Now',
      iso: t.now.iso,
      relative: t.now.relative,
      dot: 'bg-brand-400',
    });
    if (t.expiresAt) {
      rows.push({
        key: 'exp',
        label: 'Expires at',
        iso: t.expiresAt.iso,
        relative: t.expiresAt.relative,
        dot: 'bg-danger-400',
      });
    }
    return rows;
  });
}
