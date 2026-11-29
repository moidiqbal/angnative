// Node-only component API test for na-data-grid — no DOM, emulator or device.
// Import the harness first so the JIT compiler is loaded before @angnative/common.

import { mountNativeComponent } from './component-harness';
import { Component } from '@angular/core';
import { NaDataGridComponent, NaViewComponent } from '@angnative/common';
import { describe, expect, it } from 'vitest';

const ROWS = '{"columns":[{"key":"name","label":"Name","weight":2}],"rows":[{"id":1,"name":"Ada"}],"stableIdKey":"id"}';

@Component({
  standalone: true,
  imports: [NaViewComponent, NaDataGridComponent],
  template: `
    <na-view>
      <na-data-grid [rows]="rows" (rowPress)="onRow($event)"></na-data-grid>
    </na-view>
  `,
})
class GridHost {
  rows = ROWS;
  pressed: number[] = [];
  onRow(event: { id: number }): void { this.pressed.push(event.id); }
}

describe('na-data-grid Angular API', () => {
  it('emits the rows payload as a native SetProperty on a tagged custom node', () => {
    const h = mountNativeComponent(GridHost);
    try {
      h.detectChanges();
      const grids = h.findNodes((n) => n.nodeType === 'Custom:na-data-grid');
      expect(grids.length).toBe(1);
      expect(grids[0]!.properties.get('attr:rows')).toBe(ROWS);
      expect(h.mutationKinds).toContain('CreateNode');
      expect(h.mutationKinds).toContain('SetProperty');
    } finally { h.destroy(); }
  });

  it('forwards a native rowPress event to the Angular output', () => {
    const h = mountNativeComponent(GridHost);
    try {
      h.detectChanges();
      const grid = h.findNodes((n) => n.nodeType === 'Custom:na-data-grid')[0]!;
      expect(h.dispatchEvent(grid.id, 'rowPress', { id: 7 })).toBe(true);
      expect(h.instance.pressed).toEqual([7]);
    } finally { h.destroy(); }
  });
});
