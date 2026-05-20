import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { JwtWorkspaceService } from '@services/jwt-workspace.service';
import { EmptyPanelComponent } from '@shared/ui/empty-panel.component';
import { PanelHeaderComponent } from '@shared/ui/panel-header.component';

import { TokenInputComponent } from './token-input.component';

@Component({
  selector: 'jf-inspector-page',
  standalone: true,
  imports: [EmptyPanelComponent, PanelHeaderComponent, TokenInputComponent],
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
      </article>

      <article class="surface-panel flex min-h-[440px] flex-col lg:col-span-5">
        <jf-panel-header
          title="Decoded Token"
          subtitle="Header, payload &amp; signature"
          accentColor="info"
        >
          <ng-container slot="badge">DECODED</ng-container>
        </jf-panel-header>
        <div class="flex flex-1 items-center justify-center px-5 pb-5">
          @if (workspace.token()) {
            <jf-empty-panel
              icon="braces"
              title="Decoded view coming up"
              description="Header and payload viewers land in the next phase."
            />
          } @else {
            <jf-empty-panel
              icon="braces"
              title="Nothing to decode yet"
              description="Header and payload will render here as soon as a valid token is provided."
            />
          }
        </div>
      </article>

      <article class="surface-panel flex min-h-[440px] flex-col lg:col-span-3">
        <jf-panel-header
          title="Security &amp; Lifetime"
          subtitle="Heuristics and expiry insights"
          accentColor="warning"
        >
          <ng-container slot="badge">ANALYSIS</ng-container>
        </jf-panel-header>
        <div class="flex flex-1 items-center justify-center px-5 pb-5">
          <jf-empty-panel
            icon="shield"
            title="Awaiting analysis"
            description="Security checks, weak-algorithm detection, and a token timeline will appear here."
          />
        </div>
      </article>
    </section>
  `,
})
export class InspectorPage {
  protected readonly workspace = inject(JwtWorkspaceService);
}
