import { describe, it, expect } from 'vitest';
import {
  ELEMENT_TAGS,
  ELEMENT_CONTRACTS,
  getContract,
  isKnownElement,
  validateElementStyles,
} from './elements';

describe('element contracts (§8 / D9 na- prefix)', () => {
  it('exposes the canonical na-* tags', () => {
    expect(ELEMENT_TAGS.view).toBe('na-view');
    expect(ELEMENT_TAGS.text).toBe('na-text');
    expect(ELEMENT_TAGS.image).toBe('na-image');
    expect(ELEMENT_TAGS.scrollView).toBe('na-scroll-view');
    expect(ELEMENT_TAGS.list).toBe('na-list');
    expect(ELEMENT_TAGS.textInput).toBe('na-text-input');
    expect(ELEMENT_TAGS.pressable).toBe('na-pressable');
    expect(ELEMENT_TAGS.switch).toBe('na-switch');
    expect(ELEMENT_TAGS.activityIndicator).toBe('na-activity-indicator');
    expect(ELEMENT_TAGS.candlestick).toBe('na-candlestick');
    expect(ELEMENT_TAGS.dataGrid).toBe('na-data-grid');
    expect(ELEMENT_TAGS.chart).toBe('na-chart');
    expect(ELEMENT_TAGS.calendar).toBe('na-calendar');
    expect(ELEMENT_TAGS.richText).toBe('na-rich-text');
    expect(ELEMENT_TAGS.card).toBe('na-card');
    expect(ELEMENT_TAGS.slot).toBe('na-slot');
  });

  it('has 304 element contracts', () => {
    expect(ELEMENT_CONTRACTS.size).toBe(304);
    expect(getContract('na-echarts')!.nodeType).toBe('Custom:na-echarts');
    expect(getContract('na-card')!.nodeType).toBe('Custom:na-card');
    expect(getContract('na-rich-text')!.nodeType).toBe('Custom:na-rich-text');
    expect(getContract('na-chart')!.nodeType).toBe('Custom:na-chart');
    expect(getContract('na-calendar')!.nodeType).toBe('Custom:na-calendar');
    const grid = getContract('na-data-grid')!;
    expect(grid.nodeType).toBe('Custom:na-data-grid');
    expect(grid.recyclesView).toBe(true);
    expect(grid.capabilities).toContain('recycle');
    // Material contracts
    expect(getContract('na-mat-button')!.nodeType).toBe('Custom:na-mat-button');
    expect(getContract('na-mat-card')!.nodeType).toBe('Custom:na-mat-card');
    expect(getContract('na-mat-input')!.nodeType).toBe('Custom:na-mat-input');
    expect(getContract('na-mat-select')!.nodeType).toBe('Custom:na-mat-select');
    expect(getContract('na-mat-table')!.nodeType).toBe('Custom:na-mat-table');
  });

  it('declares contract-level accessibility attributes (no device claim)', () => {
    const pressable = getContract('na-pressable')!;
    expect(pressable.accessibility).toContain('attr:aria-label');
    expect(pressable.accessibility).toContain('attr:role');
    expect(getContract('na-text')!.accessibility).toContain('attr:hint');
  });

  it('recognizes known elements', () => {
    expect(isKnownElement('na-view')).toBe(true);
    expect(isKnownElement('na-text')).toBe(true);
    expect(isKnownElement('native-view')).toBe(false); // legacy, not canonical
    expect(isKnownElement('div')).toBe(false);
  });

  it('returns contracts with defaults', () => {
    const view = getContract('na-view')!;
    expect(view.tag).toBe('na-view');
    expect(view.nodeType).toBe('View');
    expect(view.defaultStyles.flexDirection).toBe('column');
    expect(view.hostsText).toBe(false);

    const text = getContract('na-text')!;
    expect(text.nodeType).toBe('Text');
    expect(text.hostsText).toBe(true);

    const list = getContract('na-list')!;
    expect(list.recyclesView).toBe(true);
    expect(list.capabilities).toContain('recycle');

    const chart = getContract('na-candlestick')!;
    expect(chart.defaultStyles.height).toBe('220px');
    expect(chart.allowedChildren).toEqual([]);
    expect(chart.capabilities).toContain('chart');
  });

  it('uses tagged custom node types on the wire for the custom primitives', () => {
    expect(getContract('na-list')!.nodeType).toBe('Custom:na-list');
    expect(getContract('na-switch')!.nodeType).toBe('Custom:na-switch');
    expect(getContract('na-activity-indicator')!.nodeType).toBe(
      'Custom:na-activity-indicator',
    );
    expect(getContract('na-candlestick')!.nodeType).toBe('Custom:na-candlestick');
    // Generic component hosts stay untagged.
    expect(getContract('na-view')!.nodeType).toBe('View');
    expect(getContract('na-pressable')!.nodeType).toBe('Button');
  });

  it('validates element styles', () => {
    const out = validateElementStyles('na-view', { width: '20', padding: '8' });
    expect(out.width).toBe('20px');
    expect(out.padding).toBe('8px');
  });

  it('rejects styles that do not apply to the element', () => {
    expect(() => validateElementStyles('na-image', { color: 'red' })).toThrow(
      /does not apply/,
    );
  });

  it('throws on unknown elements', () => {
    expect(getContract('na-not-an-element')).toBeUndefined();
    expect(() => validateElementStyles('na-ghost', {})).toThrow(/Unknown/);
  });
});
