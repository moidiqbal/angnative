import { NativeTree } from './native-dom';
import { RendererStyleFlags2 } from '@angular/core';
import { beforeEach, describe, it, expect } from 'vitest';
import {
  AngNativeRenderer,
  AngNativeRendererFactory2,
  bootstrapNativeAngular,
  canonicalElementTag,
  tagToNodeType,
} from './renderer.ts';
import { NativeElement, ElementRegistry } from './native-element';

describe('Angular template compatibility', () => {
  it('keeps sibling events and DOM access alive after component teardown', () => {
    const factory = new AngNativeRendererFactory2();
    const r = factory.getRenderer();
    const row = r.createElement('section');
    const sibling = r.createElement('input');
    const child = factory.createRenderer(row, { id: 'row', styles: [], data: {}, encapsulation: 2 });
    let count = 0;
    sibling.addEventListener('input', () => count++);
    child.destroy();
    sibling.value = 'live';
    expect(sibling.value).toBe('live');
    r.dispatchNativeEvent(sibling.id, 'input', {});
    expect(count).toBe(1);
    factory.ngOnDestroy();
    expect(r.dispatchNativeEvent(sibling.id, 'input', {})).toBe(false);
  });

  it('moves projected children from the synthetic root without duplicating them', () => {
    const renderer = new AngNativeRenderer();
    const host = renderer.createElement('section');
    const anchor = renderer.createComment('slot');
    const field = renderer.createElement('input');
    renderer.appendChild(host, anchor);
    renderer.appendChild(null, field);
    expect(renderer.parentNode(field).id).toBe(0);
    renderer.insertBefore(host, field, anchor);
    renderer.insertBefore(host, field, anchor);
    expect(host.children).toEqual([field.id, anchor.id]);
    expect(renderer.nextSibling(field)).toBe(anchor);
    renderer.destroy();
  });

  it('preserves template names for DOM consumers across native tag mapping', () => {
    const renderer = new AngNativeRenderer();
    expect(renderer.createElement('input').nodeName).toBe('INPUT');
    expect(renderer.createElement('textarea').tagName).toBe('TEXTAREA');
    expect(renderer.createElement('section').nodeName).toBe('SECTION');
    expect(renderer.createText('hello').nodeName).toBe('#text');
    expect(renderer.createComment('anchor').nodeName).toBe('#comment');
    renderer.destroy();
  });

  it('shares form properties across native edits, Angular and ElementRef', () => {
    const renderer = new AngNativeRenderer();
    const input = renderer.createElement('input');
    input.value = 'initial';
    expect(input.properties.get('value')).toBe('initial');
    renderer.setProperty(input, 'disabled', true);
    expect(input.disabled).toBe(true);
    input.disabled = false;
    const stop = renderer.listen(input, 'input', () => {
      expect(input.value).toBe('مرحبا');
      expect(input.checked).toBe(false);
    });
    input.checked = true;
    renderer.dispatchNativeEvent(input.id, 'input', { target: { value: 'مرحبا', checked: false } });
    expect(input.value).toBe('مرحبا');
    stop();
    renderer.destroy();
  });

  it('restores document lookups after out-of-order native teardown', () => {
    const original = () => null;
    const runtime: any = { document: { querySelector: original } };
    const attach = () => {
      const registry = new ElementRegistry();
      const field = new NativeElement(1, 'input', 'TextInput');
      registry.registerWithId(field);
      const tree = new NativeTree(registry, new WeakMap([[field, 'input']]));
      return { field, dispose: tree.install(runtime) };
    };
    const first = attach();
    const second = attach();
    first.dispose();
    expect(runtime.document.querySelector('input')).toBe(second.field);
    second.dispose();
    expect(runtime.document.querySelector).toBe(original);
    expect(runtime.document).not.toHaveProperty('getElementById');
    expect(runtime).not.toHaveProperty('__angnativeFrames');
  });

  it('deduplicates direct listeners and releases them on node destruction', () => {
    const renderer = new AngNativeRenderer();
    const field = renderer.createElement('input');
    let calls = 0;
    const handler = () => { calls++; };
    field.addEventListener('input', handler, { once: true });
    field.addEventListener('input', handler);
    renderer.dispatchNativeEvent(field.id, 'input', {});
    expect(renderer.dispatchNativeEvent(field.id, 'input', {})).toBe(false);
    expect(calls).toBe(1);
    field.addEventListener('input', handler);
    renderer.destroyNode?.(field);
    expect(renderer.dispatchNativeEvent(field.id, 'input', {})).toBe(false);
  });

  it('keeps classList live across Angular and direct DOM mutations', () => {
    const renderer = new AngNativeRenderer();
    const root = renderer.createElement('section');
    const input = renderer.createElement(root, 'input');
    const classes = input.classList;
    renderer.setAttribute(input, 'class', 'field');
    classes.add('cdk-text-field-autofill-monitored', 'field');
    expect(classes.length).toBe(2);
    renderer.addClass(input, 'active');
    expect(classes.contains('active')).toBe(true);
    expect(root.querySelector('.active')).toBe(input);
    classes.remove('cdk-text-field-autofill-monitored');
    expect(classes.toggle('active', false)).toBe(false);
    expect(input.className).toBe('field');
    input.removeAttribute('class');
    expect(classes.length).toBe(0);
  });

  it('supports native attribute lookups and focus requests', () => {
    const renderer = new AngNativeRenderer();
    const root = renderer.createElement('section');
    const field = renderer.createElement(root, 'input');
    field.setAttribute('id', 'amount');
    expect(root.querySelector('#amount')).toBe(field);
    field.focus();
    expect(field.properties.get('nativeFocus')).toBe(true);
    field.blur();
    expect(field.properties.get('nativeFocus')).toBe(false);
    field.removeAttribute('id');
    expect(root.querySelector('#amount')).toBeNull();
  });

  it('exposes ordered DOM child snapshots and tracks containment after removal', () => {
    const renderer = new AngNativeRenderer();
    const root = renderer.createElement('div');
    const item = renderer.createElement(root, 'span');
    const text = renderer.createText('Title');
    const marker = renderer.createComment('anchor');
    renderer.appendChild(item, text);
    renderer.appendChild(root, marker);
    expect(root.childNodes).toEqual([item, marker]);
    expect(marker.nodeType).toBe(root.COMMENT_NODE);
    expect(root.contains(root)).toBe(true);
    expect(root.contains(text)).toBe(true);
    expect(root.contains(null)).toBe(false);
    renderer.removeChild(root, item);
    expect(root.childNodes).toEqual([marker]);
    expect(root.contains(text)).toBe(false);
    renderer.destroy();
  });

  it('distinguishes direct children from descendants and reacts to ancestor class changes', () => {
    const renderer = new AngNativeRenderer();
    const host = renderer.createElement('demo-root');
    const panel = renderer.createElement(host, 'section');
    const direct = renderer.createElement(panel, 'span');
    const nested = renderer.createElement(renderer.createElement(panel, 'div'), 'span');
    renderer.scope(host, ['.panel > span { padding: 4px } .panel span { gap: 8px }']);
    renderer.addClass(panel, 'panel');
    renderer.flushBatch();
    expect(direct.styles.get('padding')).toBe('4px');
    expect(nested.styles.has('padding')).toBe(false);
    expect(nested.styles.get('gap')).toBe('8px');
    renderer.removeClass(panel, 'panel');
    renderer.flushBatch();
    expect(nested.styles.get('gap')).toBe('0px');
  });

  it('recomputes custom properties after moving a child, resizing and removing inline declarations', () => {
    const renderer = new AngNativeRenderer();
    const host = renderer.createElement('demo-root');
    const child = renderer.createElement('span');
    const panel = renderer.createElement(host, 'section');
    const other = renderer.createElement(host, 'article');
    renderer.scope(host, [
      'section { --space: 4px } @media (max-width: 600px) { section { --space: 8px } }',
      'span { gap: var(--space, 2px) }',
    ]);
    renderer.appendChild(panel, child);
    renderer.resize(800);
    expect(child.styles.get('gap')).toBe('4px');
    renderer.resize(500);
    expect(child.styles.get('gap')).toBe('8px');
    renderer.setStyle(panel, '--space', '6px');
    renderer.flushBatch();
    expect(child.styles.get('gap')).toBe('6px');
    renderer.removeStyle(panel, '--space');
    renderer.flushBatch();
    expect(child.styles.get('gap')).toBe('8px');
    renderer.appendChild(other, child);
    renderer.flushBatch();
    expect(child.styles.get('gap')).toBe('2px');
  });

  it('propagates inline variables through unstyled ancestors and nested component scopes', () => {
    const renderer = new AngNativeRenderer();
    const host = renderer.selectRootElement('demo-root');
    const nested = renderer.createElement(host, 'nested-root');
    const child = renderer.createElement(nested, 'span');
    renderer.scope(nested, ['span { gap: var(--spacing, 3px) }']);
    renderer.setAttribute(host, 'style', '--spacing: 5px');
    renderer.setStyle(child, 'padding', 'var(--spacing, 1px)');
    renderer.flushBatch();
    expect(child.styles.get('gap')).toBe('5px');
    expect(child.styles.get('padding')).toBe('5px');
    expect(host.styles.has('--spacing')).toBe(false);
    renderer.removeAttribute(host, 'style');
    renderer.flushBatch();
    expect(child.styles.get('gap')).toBe('3px');
    expect(child.styles.get('padding')).toBe('1px');
  });

  it('restores inline and stylesheet winners as importance and classes change', () => {
    const renderer = new AngNativeRenderer();
    const host = renderer.createElement('demo-root');
    const row = renderer.createElement(host, 'section');
    renderer.scope(host, ['section { gap: 1px } .active { gap: 2px !important }']);
    renderer.addClass(row, 'active');
    renderer.setStyle(row, 'gap', '3px');
    renderer.flushBatch();
    expect(row.styles.get('gap')).toBe('2px');
    renderer.setStyle(row, 'gap', '4px', RendererStyleFlags2.Important);
    renderer.flushBatch();
    expect(row.styles.get('gap')).toBe('4px');
    renderer.setStyle(row, 'gap', '5px');
    renderer.flushBatch();
    expect(row.styles.get('gap')).toBe('2px');
    renderer.removeClass(row, 'active');
    renderer.flushBatch();
    expect(row.styles.get('gap')).toBe('5px');
    renderer.removeStyle(row, 'gap');
    renderer.flushBatch();
    expect(row.styles.get('gap')).toBe('1px');
  });

  it('replaces style attributes and recomputes priorities on resize and removal', () => {
    const renderer = new AngNativeRenderer();
    const host = renderer.createElement('demo-root');
    const row = renderer.createElement(host, 'section');
    renderer.scope(host, ['section { gap: 1px } @media (max-width: 600px) { section { gap: 2px !important } }']);
    renderer.setAttribute(row, 'style', 'gap: 3px !important; gap: 4px; padding: 8px');
    renderer.resize(400);
    expect(row.styles.get('gap')).toBe('3px');
    renderer.setAttribute(row, 'style', 'gap: 5px;');
    renderer.flushBatch();
    expect(row.styles.get('gap')).toBe('2px');
    expect(row.styles.get('padding')).toBe('0px');
    renderer.resize(800);
    expect(row.styles.get('gap')).toBe('5px');
    renderer.removeAttribute(row, 'style');
    renderer.flushBatch();
    expect(row.styles.get('gap')).toBe('1px');
  });

  it('scopes responsive component styles and preserves inline bindings', () => {
    const renderer = new AngNativeRenderer();
    const host = renderer.createElement('demo-root');
    const row = renderer.createElement(host, 'section');
    renderer.scope(host, [`
      section { flex-direction: row; gap: 8px }
      @media (max-width: 600px) { .fields[_ngcontent-%COMP%] { flex-direction: column } }
    `]);
    renderer.addClass(row, 'fields');
    renderer.resize(400);
    expect(row.styles.get('flexDirection')).toBe('column');
    expect(row.styles.get('gap')).toBe('8px');
    renderer.resize(800);
    expect(row.styles.get('flexDirection')).toBe('row');
    renderer.setAttribute(row, 'style', 'flex-direction: row-reverse;');
    renderer.resize(300);
    expect(row.styles.get('flexDirection')).toBe('row-reverse');
    renderer.removeStyle(row, 'flex-direction');
    renderer.flushBatch();
    expect(row.styles.get('flexDirection')).toBe('column');
    renderer.removeClass(row, 'fields');
    renderer.flushBatch();
    expect(row.styles.get('flexDirection')).toBe('row');
  });

  it('maps Material primitives and user-supplied widget aliases', () => {
    const renderer = new AngNativeRenderer({ elementAdapters: { 'vendor-field': 'input' } });
    expect(renderer.createElement('mat-card-title').nativeNodeType).toBe('Text');
    expect(renderer.createElement('mat-spinner').nativeNodeType).toBe('Custom:na-activity-indicator');
    expect(renderer.createElement('vendor-field').nativeNodeType).toBe('TextInput');
  });
});

describe('tagToNodeType (mirrors Rust NodeType::from_tag)', () => {
  it('maps canonical na-* tags', () => {
    expect(tagToNodeType('na-view')).toBe('View');
    expect(tagToNodeType('na-text')).toBe('Text');
    expect(tagToNodeType('na-button')).toBe('Button');
    expect(tagToNodeType('na-image')).toBe('Image');
    expect(tagToNodeType('na-scroll-view')).toBe('ScrollView');
    expect(tagToNodeType('na-text-input')).toBe('TextInput');
    expect(tagToNodeType('na-pressable')).toBe('Button');
  });

  it('uses exact tagged custom wire types for the custom primitives', () => {
    expect(tagToNodeType('na-list')).toBe('Custom:na-list');
    expect(tagToNodeType('na-data-grid')).toBe('Custom:na-data-grid');
    expect(tagToNodeType('na-chart')).toBe('Custom:na-chart');
    expect(tagToNodeType('na-calendar')).toBe('Custom:na-calendar');
    expect(tagToNodeType('na-rich-text')).toBe('Custom:na-rich-text');
    expect(tagToNodeType('na-card')).toBe('Custom:na-card');
    expect(tagToNodeType('na-switch')).toBe('Custom:na-switch');
    expect(tagToNodeType('na-activity-indicator')).toBe('Custom:na-activity-indicator');
    expect(tagToNodeType('na-candlestick')).toBe('Custom:na-candlestick');
  });

  it('accepts legacy aliases', () => {
    expect(tagToNodeType('native-view')).toBe('View');
    expect(tagToNodeType('div')).toBe('View');
    expect(tagToNodeType('span')).toBe('Text');
    expect(tagToNodeType('img')).toBe('Image');
  });

  it('defaults unknown to untagged Custom', () => {
    expect(tagToNodeType('na-foo')).toBe('Custom');
    expect(tagToNodeType('custom-tag')).toBe('Custom');
  });
});

describe('canonicalElementTag', () => {
  it('maps HTML input to the native text input primitive', () => {
    expect(canonicalElementTag('input')).toBe('na-text-input');
  });

  it('keeps canonical custom primitive tags intact', () => {
    expect(canonicalElementTag('na-list')).toBe('na-list');
    expect(canonicalElementTag('na-switch')).toBe('na-switch');
    expect(canonicalElementTag('NA-ACTIVITY-INDICATOR')).toBe('na-activity-indicator');
    expect(canonicalElementTag('NA-CANDLESTICK')).toBe('na-candlestick');
    expect(canonicalElementTag('na-pressable')).toBe('na-pressable');
  });
});

describe('AngNativeRenderer mutation batching', () => {
  let flushes: string[] = [];
  let renderer: AngNativeRenderer;

  beforeEach(() => {
    flushes = [];
    renderer = new AngNativeRenderer({
      flush: { onFlush: (json) => flushes.push(json) },
    });
  });

  function lastBatch(): any {
    renderer.flushBatch();
    return JSON.parse(flushes[flushes.length - 1]!);
  }

  it('sends explicit column layout to the host even when the shadow default is column', () => {
    const host = renderer.createElement('finance-root');
    const section = renderer.createElement(host, 'section');
    renderer.scope(host, ['section { flex-direction: column; gap: 8px }']);
    const commands = lastBatch().commands;
    expect(commands).toContainEqual({ kind: 'SetStyle', id: section.id, key: 'flexDirection', value: 'column' });
    expect(commands).toContainEqual({ kind: 'SetStyle', id: section.id, key: 'gap', value: '8px' });
  });

  it('keeps a masked inline update off the host until the important class is removed', () => {
    const host = renderer.createElement('demo-root');
    const row = renderer.createElement(host, 'section');
    renderer.scope(host, ['.compact { gap: 2px !important }']);
    renderer.addClass(row, 'compact');
    renderer.flushBatch();
    renderer.setStyle(row, 'gap', '9px');
    renderer.flushBatch();
    expect(flushes).toHaveLength(1);
    renderer.removeClass(row, 'compact');
    const styles = lastBatch().commands.filter((cmd: any) => cmd.kind === 'SetStyle');
    expect(styles).toEqual([{ kind: 'SetStyle', id: row.id, key: 'gap', value: '9px' }]);
  });

  it('emits CreateNode + InsertChild on createElement with parent', () => {
    const root = renderer.createElement(null, 'na-view');
    const child = renderer.createElement(root, 'na-text');
    renderer.setValue(child, 'hello');

    const batch = lastBatch();
    const kinds = batch.commands.map((c: any) => c.kind);
    expect(kinds).toContain('CreateNode');
    expect(kinds).toContain('InsertChild');
    expect(kinds).toContain('SetTextContent');

    const create = batch.commands.find((c: any) => c.kind === 'CreateNode' && c.id === child.id);
    expect(create.nodeType).toBe('Text');
  });

  it('emit tagged CreateNode ops for canonical custom primitives', () => {
    for (const [tag, nodeType] of [
      ['na-list', 'Custom:na-list'],
      ['na-switch', 'Custom:na-switch'],
      ['na-activity-indicator', 'Custom:na-activity-indicator'],
      ['na-candlestick', 'Custom:na-candlestick'],
    ] as const) {
      const el = renderer.createElement(null, tag);
      expect(el.nativeNodeType).toBe(nodeType);

      const create = lastBatch().commands.find(
        (c: any) => c.kind === 'CreateNode' && c.id === el.id,
      );
      expect(create.nodeType).toBe(nodeType);
    }
  });

  it('rejects unknown elements loudly (§5.3 analogue)', () => {
    expect(() => renderer.createElement(null, 'na-ghost')).toThrow(/Unknown/);
    expect(() => renderer.createElement(null, 'div')).not.toThrow(); // normalized legacy alias
  });

  it('setStyle validates against the style table', () => {
    const el = renderer.createElement(null, 'na-view');
    renderer.setStyle(el, 'flexDirection', 'row');
    renderer.setStyle(el, 'width', '200');

    const setStyle = lastBatch().commands.find(
      (c: any) => c.kind === 'SetStyle' && c.key === 'flexDirection',
    );
    expect(setStyle.value).toBe('row');

    const setWidth = lastBatch().commands.find(
      (c: any) => c.kind === 'SetStyle' && c.key === 'width',
    );
    expect(setWidth.value).toBe('200px');
  });

  it('canonicalizes kebab style keys before recording SetStyle', () => {
    const el = renderer.createElement(null, 'na-view');
    renderer.setStyle(el, 'flex-direction', 'row');
    renderer.setStyle(el, 'font-size', '24px');
    renderer.setStyle(el, 'margin-top', '12px');

    const keys = lastBatch().commands
      .filter((command: any) => command.kind === 'SetStyle')
      .map((command: any) => command.key);
    expect(keys).toContain('flexDirection');
    expect(keys).toContain('fontSize');
    expect(keys).toContain('marginTop');
    expect(keys).not.toContain('flex-direction');
    expect((el as any).styles.get('flexDirection')).toBe('row');
  });

  it('animate() emits interpolated native style mutations and a finish event', async () => {
    const el = renderer.createElement(null, 'na-view');
    let finished = 0;
    const player = (el as any).animate(
      [{ offset: 0, opacity: 0 }, { offset: 1, opacity: 1 }],
      { duration: 100 },
    ) as {
      addEventListener(type: string, listener: () => void): void;
      play(): unknown;
    };
    player.addEventListener('finish', () => { finished++; });
    player.play();

    const values = lastBatch().commands
      .filter((command: any) => command.kind === 'SetStyle' && command.key === 'opacity')
      .map((command: any) => command.value);
    expect(values).toEqual(['0', '0.5', '1']);

    await new Promise<void>((resolve) => queueMicrotask(resolve));
    expect(finished).toBe(1);
  });

  it('animate() with easing emits host-clock eased SetStyle mutations', () => {
    const globals = globalThis as unknown as Record<string, unknown>;
    const keys = ['na_nowMs', 'requestAnimationFrame', 'cancelAnimationFrame'] as const;
    const saved = new Map<string, unknown>(keys.map((key) => [key, globals[key]]));
    let now = 0;
    const frames: Array<(timestamp: number) => void> = [];
    globals['na_nowMs'] = () => now;
    globals['requestAnimationFrame'] = (callback: (timestamp: number) => void) => {
      frames.push(callback);
      return frames.length;
    };
    globals['cancelAnimationFrame'] = (id: number) => {
      if (id > 0 && id <= frames.length) frames[id - 1] = () => {};
    };

    try {
      const el = renderer.createElement(null, 'na-view');
      renderer.flushBatch();
      const player = (el as any).animate(
        [{ offset: 0, opacity: 0 }, { offset: 1, opacity: 1 }],
        { duration: 100, easing: 'ease-in' },
      ) as { play(): unknown };
      player.play();

      const opacityValues = () => {
        renderer.flushBatch();
        return flushes.flatMap((json) => {
          const batch = JSON.parse(json);
          return batch.commands
            .filter((command: any) => command.kind === 'SetStyle' && command.key === 'opacity')
            .map((command: any) => String(command.value));
        });
      };

      expect(opacityValues()).toEqual(['0']);
      now = 50;
      frames.shift()?.(0);
      expect(opacityValues()).toEqual(['0', '0.25']);
      now = 100;
      frames.shift()?.(0);
      expect(opacityValues()).toEqual(['0', '0.25', '1']);
    } finally {
      for (const [key, value] of saved) {
        if (value === undefined) delete globals[key];
        else globals[key] = value;
      }
    }
  });

  it('setStyle throws on unknown property', () => {
    const el = renderer.createElement(null, 'na-view');
    expect(() => renderer.setStyle(el, 'border-box', '1px')).toThrow(/Unknown/);
  });

  it('setProperty records arbitrary values', () => {
    const el = renderer.createElement(null, 'na-view');
    renderer.setProperty(el, 'disabled', true);
    const setProp = lastBatch().commands.find(
      (c: any) => c.kind === 'SetProperty' && c.key === 'disabled',
    );
    expect(setProp.value).toBe(true);
  });

  it('registers JSON-safe event listeners and dispatches them by stable listener id', () => {
    const el = renderer.createElement(null, 'na-button');
    let received: unknown;
    const unlisten = renderer.listen(el, 'press', (event) => {
      received = event;
    });

    const batch = lastBatch();
    const listener = batch.commands.find(
      (command: any) => command.kind === 'SetProperty' && command.key.startsWith('listener:press:'),
    );
    expect(listener.value).toEqual({ eventName: 'press', listenerId: 1 });
    const event = { source: 'native' };
    renderer.dispatchEvent(listener.value.listenerId, event);
    expect(received).toBe(event);

    unlisten();
    expect(renderer.dispatchEvent(listener.value.listenerId, event)).toBeUndefined();
  });

  it('routes native events to listeners by node id and event name', () => {
    const el = renderer.createElement(null, 'na-button');
    const received: unknown[] = [];
    renderer.listen(el, 'press', (event) => {
      received.push(event);
    });

    const event = { source: 'native' };
    expect(renderer.dispatchNativeEvent(el.id, 'press', event)).toBe(true);
    expect(received).toEqual([event]);

    // A different event name or node must not fire the listener.
    expect(renderer.dispatchNativeEvent(el.id, 'release', event)).toBe(false);
    expect(renderer.dispatchNativeEvent(el.id + 100, 'press', event)).toBe(false);
    expect(received).toEqual([event]);
  });

  it('appendChild / removeChild record mutations', () => {
    const parent = renderer.createElement(null, 'na-view');
    const child = renderer.createElement(null, 'na-view');
    renderer.appendChild(parent, child);
    renderer.removeChild(parent, child);

    const kinds = lastBatch().commands.map((c: any) => c.kind);
    expect(kinds).toContain('InsertChild');
    expect(kinds).toContain('RemoveChild');
  });

  it('flushBatch emits a single batch then clears', () => {
    const el = renderer.createElement(null, 'na-view');
    renderer.setStyle(el, 'opacity', '0.5');
    renderer.flushBatch();
    expect(flushes.length).toBe(1);
    expect(renderer.pendingCount()).toBe(0);
    renderer.setStyle(el, 'opacity', '1');
    expect(renderer.pendingCount()).toBe(1);
    renderer.flushBatch();
    expect(flushes.length).toBe(2);
  });

  it('no flush handler => no throws, mutations just accumulate', () => {
    const noFlush = new AngNativeRenderer({});
    const el = noFlush.createElement(null, 'na-view');
    noFlush.setStyle(el, 'width', '100');
    expect(noFlush.pendingCount()).toBe(2); // CreateNode + SetStyle
    expect(() => noFlush.flushBatch()).not.toThrow();
  });
});

describe('AngNativeRendererFactory2', () => {
  it('returns a shared renderer and flushes on end()', () => {
    const flushes: string[] = [];
    const factory = new AngNativeRendererFactory2({
      flush: { onFlush: (json) => flushes.push(json) },
    });
    const r1 = factory.createRenderer(null, null);
    const r2 = factory.createRenderer(null, null);
    expect(r1).toBe(r2); // singleton

    const el = r1.createElement('na-view');
    r1.setStyle(el, 'height', '50');
    factory.end();
    expect(flushes.length).toBe(1);
  });

  it('bootstrapNativeAngular wires a flush handler', () => {
    const flushes: string[] = [];
    const factory = bootstrapNativeAngular({
      onFlush: (json) => flushes.push(json),
    });
    const renderer = factory.createRenderer(null, null);
    const el = renderer.createElement('na-text');
    renderer.setValue(el, 'hi');
    factory.end();
    expect(flushes.length).toBe(1);
    const batch = JSON.parse(flushes[0]!);
    const setText = batch.commands.find((c: any) => c.kind === 'SetTextContent');
    expect(setText.text).toBe('hi');
  });

  it('NativeElement applyDefaults + registry', () => {
    const registry = new ElementRegistry();
    const el = new NativeElement(registry.allocateId(), 'na-view', 'View');
    registry.register(el);
    expect(registry.size()).toBe(1);
    expect(registry.get(el.id)).toBe(el);
    registry.remove(el.id);
    expect(registry.size()).toBe(0);
  });
});
