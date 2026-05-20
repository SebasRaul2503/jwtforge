import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { JwtWorkspaceService } from '@services/jwt-workspace.service';
import { EmptyPanelComponent } from '@shared/ui/empty-panel.component';
import { PanelHeaderComponent } from '@shared/ui/panel-header.component';

import { DecodedViewComponent } from './decoded-view.component';
import { SecurityViewComponent } from './security-view.component';
import { TimelineViewComponent } from './timeline-view.component';
import { TokenHistoryComponent } from './token-history.component';
import { TokenInputComponent } from './token-input.component';

@Component({
  selector: 'jf-inspector-page',
  standalone: true,
  imports: [
    DecodedViewComponent,
    EmptyPanelComponent,
    PanelHeaderComponent,
    SecurityViewComponent,
    TimelineViewComponent,
    TokenHistoryComponent,
    TokenInputComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="mx-auto grid w-full max-w-[1600px] gap-5 px-5 pt-6 pb-12 lg:grid-cols-12 lg:gap-6"
      aria-label="JWT inspector workspace"
    >
      <article class="surface-panel flex min-h-[440px] flex-col lg:col-span-4">
        <jf-panel-header
          title="Encoded Token"
          subtitle="Paste a JWT to decode it locally"
          accentColor="brand"
        >
          <ng-container slot="badge">INPUT</ng-container>
        </jf-panel-header>
        <jf-token-input />
        <jf-token-history />
      </article>

      <article class="surface-panel flex min-h-[440px] flex-col lg:col-span-5">
        <jf-panel-header
          title="Decoded Token"
          subtitle="Header, payload &amp; signature"
          accentColor="info"
        >
          <ng-container slot="badge">DECODED</ng-container>
        </jf-panel-header>
        <jf-decoded-view />
      </article>

      <article class="surface-panel flex min-h-[440px] flex-col lg:col-span-3">
        <jf-panel-header
          title="Security &amp; Lifetime"
          subtitle="Heuristics and expiry insights"
          accentColor="warning"
        >
          <ng-container slot="badge">ANALYSIS</ng-container>
        </jf-panel-header>
        <div class="flex flex-1 flex-col gap-5 overflow-y-auto px-5 pb-5">
          @if (workspace.token()) {
            <jf-timeline-view />
            <hr class="border-t border-border-subtle/60" />
            <jf-security-view />
          } @else {
            <div class="flex flex-1 items-center justify-center">
              <jf-empty-panel
                icon="shield"
                title="Awaiting analysis"
                description="Security checks, weak-algorithm detection, and a token timeline will appear here."
              />
            </div>
          }
        </div>
      </article>
    </section>
  `,
})
export class InspectorPage {
  protected readonly workspace = inject(JwtWorkspaceService);
}
