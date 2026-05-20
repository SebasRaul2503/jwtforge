import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { JwtWorkspaceService } from '@services/jwt-workspace.service';
import { WorkspaceHistoryService } from '@services/workspace-history.service';

@Component({
  selector: 'jf-token-history',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (history.hasEntries()) {
      <section class="border-t border-border-subtle/70 px-5 pt-3 pb-4">
        <header class="mb-2 flex items-center justify-between gap-2">
          <h3 class="text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
            Recent tokens
          </h3>
          <button
            type="button"
            class="text-[10.5px] font-medium text-text-muted transition-colors hover:text-danger-400"
            (click)="history.clear()"
          >
            Clear all
          </button>
        </header>
        <ul class="space-y-1" role="list">
          @for (entry of entries(); track entry.raw) {
            <li class="flex items-center gap-1.5">
              <button
                type="button"
                class="text-mono group flex flex-1 items-center justify-between gap-2 truncate rounded-md border border-border-subtle bg-surface-2/50 px-2.5 py-1.5 text-left text-[11px] text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
                [attr.title]="entry.raw"
                (click)="loadEntry(entry.raw)"
              >
                <span class="truncate">{{ shortLabel(entry.raw) }}</span>
                <span class="shrink-0 text-[10px] text-text-muted">
                  {{ relativeTime(entry.addedAt) }}
                </span>
              </button>
              <button
                type="button"
                class="grid h-6 w-6 place-items-center rounded-md border border-border-subtle/70 text-text-muted transition-colors hover:border-danger-500 hover:bg-danger-500/10 hover:text-danger-400"
                [attr.aria-label]="'Remove ' + shortLabel(entry.raw)"
                (click)="history.remove(entry.raw)"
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
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </li>
          }
        </ul>
      </section>
    }
  `,
})
export class TokenHistoryComponent {
  protected readonly history = inject(WorkspaceHistoryService);
  private readonly workspace = inject(JwtWorkspaceService);

  protected readonly entries = computed(() => this.history.entries());

  protected loadEntry(raw: string): void {
    this.workspace.loadFromHistory(raw);
  }

  protected shortLabel(raw: string): string {
    if (raw.length <= 28) {
      return raw;
    }
    return `${raw.slice(0, 12)}…${raw.slice(-12)}`;
  }

  protected relativeTime(addedAt: number): string {
    const diffSec = Math.max(0, Math.floor((Date.now() - addedAt) / 1000));
    if (diffSec < 10) return 'just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const min = Math.floor(diffSec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const day = Math.floor(hr / 24);
    return `${day}d ago`;
  }
}
