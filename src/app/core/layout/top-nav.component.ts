import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'jf-top-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="sticky top-0 z-30 border-b border-border-subtle/80 bg-surface-0/70 backdrop-blur-xl"
    >
      <div class="mx-auto flex h-14 max-w-[1600px] items-center gap-4 px-5">
        <a class="flex items-center gap-2.5" href="/" aria-label="JWTForge home">
          <span
            class="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 shadow-elevated"
          >
            <svg
              viewBox="0 0 24 24"
              class="h-4 w-4 text-white"
              fill="none"
              stroke="currentColor"
              stroke-width="2.25"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
          <span class="flex items-baseline gap-1.5 leading-none">
            <span class="text-[15px] font-semibold tracking-tight text-text-primary">JWTForge</span>
            <span class="hidden text-[11px] text-text-muted sm:inline">v1.0</span>
          </span>
        </a>

        <nav class="ml-2 hidden items-center gap-1 md:flex" aria-label="Primary">
          <a
            routerLink="/"
            routerLinkActive="bg-surface-3/60 text-text-primary"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-text-secondary transition-colors hover:bg-surface-3/60 hover:text-text-primary"
          >
            Inspector
          </a>
          <a
            routerLink="/generator"
            routerLinkActive="bg-surface-3/60 text-text-primary"
            class="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-text-secondary transition-colors hover:bg-surface-3/60 hover:text-text-primary"
          >
            Generator
          </a>
        </nav>

        <div class="ml-auto flex items-center gap-2">
          <span
            class="hidden items-center gap-1.5 rounded-full border border-border-subtle bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-text-secondary sm:inline-flex"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-success-500"></span>
            100% local · zero network
          </span>
          <a
            class="hidden items-center gap-1.5 rounded-md border border-border-subtle bg-surface-2 px-2.5 py-1.5 text-[12px] font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary md:inline-flex"
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View source on GitHub"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.92 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.17 0 0 1.01-.32 3.3 1.23a11.4 11.4 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.6-2.8 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z"
              />
            </svg>
            GitHub
          </a>
        </div>
      </div>
    </header>
  `,
})
export class TopNavComponent {}
