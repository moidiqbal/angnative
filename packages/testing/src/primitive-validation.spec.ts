// Invalid primitive payloads must produce a diagnostic property, not silent garbage.
// Import the harness first so the JIT compiler is loaded before @angnative/common.

import { mountNativeComponent } from './component-harness';
import { Component } from '@angular/core';
import {
  NaCalendarComponent,
  NaCardComponent,
  NaChartComponent,
  NaDataGridComponent,
  NaRichTextComponent,
  NaViewComponent,
} from '@angnative/common';
import { primitiveErrorKey } from '@angnative/contract';
import { describe, expect, it } from 'vitest';

@Component({
  standalone: true,
  imports: [
    NaViewComponent,
    NaDataGridComponent,
    NaChartComponent,
    NaCalendarComponent,
    NaRichTextComponent,
    NaCardComponent,
  ],
  template: `
    <na-view>
      <na-data-grid [rows]="'bad'"></na-data-grid>
      <na-chart [series]="'bad'"></na-chart>
      <na-calendar [events]="'bad'"></na-calendar>
      <na-rich-text [document]="'bad'"></na-rich-text>
      <na-card [card]="'bad'"></na-card>
    </na-view>
  `,
})
class InvalidPayloadsHost {}

describe('primitive payload diagnostics', () => {
  it('records an error property for every invalid primitive payload', () => {
    const h = mountNativeComponent(InvalidPayloadsHost);
    try {
      h.detectChanges();
      for (const kind of ['dataGrid', 'chart', 'calendar', 'richText', 'card'] as const) {
        const nodes = h.findNodes((n) => n.properties.has(primitiveErrorKey(kind)));
        expect(nodes.length, `${kind} must record an error`).toBe(1);
        expect(nodes[0]!.properties.get(primitiveErrorKey(kind))).toContain('payload must be a JSON object');
      }
    } finally { h.destroy(); }
  });
});
