import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { TopNavComponent } from '@core/layout/top-nav.component';
import { ToastViewportComponent } from '@shared/ui/toast-viewport.component';

@Component({
  selector: 'jf-root',
  standalone: true,
  imports: [RouterOutlet, ToastViewportComponent, TopNavComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col bg-surface-0 text-text-primary">
      <jf-top-nav />
      <main class="flex-1">
        <router-outlet />
      </main>
      <jf-toast-viewport />
    </div>
  `,
})
export class AppComponent {}
