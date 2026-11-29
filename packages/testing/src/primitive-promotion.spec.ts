// Promoted primitive APIs — Node-only, no Canvas/device rendering claim.
// Import the harness first so the JIT compiler is loaded before @angnative/common.

import { mountNativeComponent } from './component-harness';
import { Component } from '@angular/core';
import { NaCalendarComponent, NaChartComponent, NaViewComponent } from '@angnative/common';
import { describe, expect, it } from 'vitest';

const SERIES = '{"kind":"bar","title":"Revenue","unit":"M USD","entries":[{"label":"Q1","value":12.4,"color":"#60A5FA"}]}';
const EVENTS = '{"year":2026,"month":10,"events":[{"day":21,"time":"10:15","title":"Sprint planning","category":"Work"}]}';

@Component({
  standalone: true,
  imports: [NaViewComponent, NaChartComponent],
  template: '<na-view><na-chart [series]="series"></na-chart></na-view>',
})
class ChartHost {
  series = SERIES;
}

@Component({
  standalone: true,
  imports: [NaViewComponent, NaCalendarComponent],
  template: '<na-view><na-calendar [events]="events"></na-calendar></na-view>',
})
class CalendarHost {
  events = EVENTS;
}

describe('promoted primitive Angular APIs', () => {
  it('na-chart emits attr:series on a tagged custom node', () => {
    const h = mountNativeComponent(ChartHost);
    try {
      h.detectChanges();
      const charts = h.findNodes((n) => n.nodeType === 'Custom:na-chart');
      expect(charts.length).toBe(1);
      expect(charts[0]!.properties.get('attr:series')).toBe(SERIES);
    } finally { h.destroy(); }
  });

  it('na-calendar emits attr:events on a tagged custom node', () => {
    const h = mountNativeComponent(CalendarHost);
    try {
      h.detectChanges();
      const calendars = h.findNodes((n) => n.nodeType === 'Custom:na-calendar');
      expect(calendars.length).toBe(1);
      expect(calendars[0]!.properties.get('attr:events')).toBe(EVENTS);
    } finally { h.destroy(); }
  });
});
