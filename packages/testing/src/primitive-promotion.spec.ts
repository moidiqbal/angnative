// Promoted primitive APIs — Node-only, no Canvas/device rendering claim.
// Import the harness first so the JIT compiler is loaded before @angnative/common.

import { mountNativeComponent } from './component-harness';
import { Component } from '@angular/core';
import {
  NaCalendarComponent,
  NaCardComponent,
  NaChartComponent,
  NaRichTextComponent,
  NaViewComponent,
} from '@angnative/common';
import { describe, expect, it } from 'vitest';

const SERIES = '{"kind":"bar","title":"Revenue","unit":"M USD","entries":[{"label":"Q1","value":12.4,"color":"#60A5FA"}]}';
const EVENTS = '{"year":2026,"month":10,"events":[{"day":21,"time":"10:15","title":"Sprint planning","category":"Work"}]}';
const DOCUMENT = '{"version":1,"selection":[0,5],"runs":[{"text":"Hello","marks":[{"type":"bold"}]}]}';
const CARD = '{"title":"Hello","subtitle":"Native card","actions":[{"id":"ok","label":"OK"}]}';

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

@Component({
  standalone: true,
  imports: [NaViewComponent, NaRichTextComponent],
  template: '<na-view><na-rich-text [document]="document"></na-rich-text></na-view>',
})
class RichTextHost {
  document = DOCUMENT;
}

@Component({
  standalone: true,
  imports: [NaViewComponent, NaCardComponent],
  template: '<na-view><na-card [card]="card"></na-card></na-view>',
})
class CardHost {
  card = CARD;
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

  it('na-rich-text emits attr:document on a tagged custom node', () => {
    const h = mountNativeComponent(RichTextHost);
    try {
      h.detectChanges();
      const editors = h.findNodes((n) => n.nodeType === 'Custom:na-rich-text');
      expect(editors.length).toBe(1);
      expect(editors[0]!.properties.get('attr:document')).toBe(DOCUMENT);
    } finally { h.destroy(); }
  });

  it('na-card emits attr:card on a tagged custom node', () => {
    const h = mountNativeComponent(CardHost);
    try {
      h.detectChanges();
      const cards = h.findNodes((n) => n.nodeType === 'Custom:na-card');
      expect(cards.length).toBe(1);
      expect(cards[0]!.properties.get('attr:card')).toBe(CARD);
    } finally { h.destroy(); }
  });
});
