import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { type JsonToken, safeStringify, tokenizeJson } from '@utils/json-highlight';

@Component({
  selector: 'jf-json-viewer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (tokens(); as list) {
      <pre
        class="text-mono m-0 overflow-auto rounded-md bg-surface-1 px-4 py-3 text-[12.5px] leading-relaxed text-text-primary"
      ><code>@for (token of list; track $index) {<span [class]="classFor(token.kind)">{{ token.text }}</span>}</code></pre>
    } @else {
      <p class="text-[12px] text-danger-400">JSON could not be displayed.</p>
    }
  `,
})
export class JsonViewerComponent {
  readonly value = input.required<unknown>();
  readonly indent = input<number>(2);

  protected readonly tokens = computed<JsonToken[] | null>(() => {
    const serialized = safeStringify(this.value(), this.indent());
    if (serialized === null) {
      return null;
    }
    return tokenizeJson(serialized);
  });

  protected classFor(kind: JsonToken['kind']): string {
    switch (kind) {
      case 'key':
        return 'text-info-400';
      case 'string':
        return 'text-success-400';
      case 'number':
        return 'text-warning-400';
      case 'boolean':
        return 'text-brand-400 font-medium';
      case 'null':
        return 'text-danger-400/80 italic';
      case 'punctuation':
        return 'text-text-muted';
      default:
        return 'text-text-secondary';
    }
  }
}
