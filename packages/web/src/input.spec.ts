// @vitest-environment happy-dom
import '@angular/compiler';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WebRendererFactory2 } from './renderer';
import {
  Clipboard, HoverTracker, KeyboardTraversal, PointerCapture, Shortcuts,
  setupContextMenu, setupWheelListener,
} from './input';

afterEach(() => document.body.replaceChildren());

function controls() {
  const inputs = Array.from({ length: 3 }, () => document.createElement('input'));
  document.body.append(...inputs);
  return inputs as [HTMLInputElement, HTMLInputElement, HTMLInputElement];
}

function key(target: EventTarget, key: string, options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options });
  target.dispatchEvent(event);
  return event;
}

describe('keyboard input', () => {
  it('traverses by positive tab order before zero and wraps in both directions', () => {
    const [a, b, c] = controls();
    const group = new KeyboardTraversal();
    group.register(a, 0);
    group.register(b, 2);
    group.register(c, 1);
    expect(group.previous()).toBe(a);
    expect(group.next()).toBe(c);
    expect(group.next()).toBe(b);
    expect(group.next()).toBe(a);
    expect(document.activeElement).toBe(a);
  });

  it('skips dynamically disabled, hidden, disconnected and unregistered controls', () => {
    const [a, b, c] = controls();
    const group = new KeyboardTraversal();
    group.register(a);
    group.register(b);
    const remove = group.register(c);
    a.disabled = true;
    b.hidden = true;
    expect(group.next()).toBe(c);
    remove();
    expect(group.next()).toBeNull();
    b.hidden = false;
    expect(group.next()).toBe(b);
    b.remove();
    expect(group.next()).toBeNull();
  });

  it('only handles Tab within the active group, with Shift and teardown', () => {
    const [a, b, c] = controls();
    const group = new KeyboardTraversal();
    group.register(a);
    group.register(b);
    const stop = group.enable(document);
    a.focus();
    expect(key(a, 'Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(b);
    key(b, 'Tab', { shiftKey: true });
    expect(document.activeElement).toBe(a);
    expect(key(c, 'Tab').defaultPrevented).toBe(false);
    stop();
    expect(key(a, 'Tab').defaultPrevented).toBe(false);
  });

  it('matches exact modifiers, ignores composition and detaches shortcuts', () => {
    const shortcuts = new Shortcuts();
    const handler = vi.fn();
    const remove = shortcuts.register('shift ctrl s', handler);
    const stop = shortcuts.enable(document);
    key(document, 's', { ctrlKey: true });
    key(document, 's', { ctrlKey: true, shiftKey: true, isComposing: true });
    expect(handler).not.toHaveBeenCalled();
    expect(key(document, 'S', { ctrlKey: true, shiftKey: true }).defaultPrevented).toBe(true);
    remove();
    key(document, 's', { ctrlKey: true, shiftKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
    stop();
  });

  it('removes only the registered shortcut listener on a shared web renderer', () => {
    const renderer = new WebRendererFactory2().getRenderer();
    const a = new Shortcuts();
    const b = new Shortcuts();
    const handler = vi.fn();
    const offA = a.enable(renderer);
    const offB = b.enable(renderer);
    b.register(' Escape', handler, { preventDefault: false });
    offA();
    expect(key(document, 'Escape').defaultPrevented).toBe(false);
    offB();
    key(document, 'Escape');
    expect(handler).toHaveBeenCalledTimes(1);
    renderer.destroy();
  });
});

describe('web pointer input', () => {
  it('provides the target and client coordinates while a menu listener is active', () => {
    const [target] = controls();
    const show = vi.fn();
    const stop = setupContextMenu(target, show);
    const event = new MouseEvent('contextmenu', { cancelable: true, clientX: 100, clientY: 200 });
    target.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(show).toHaveBeenCalledWith({ relatedNode: target, clientX: 100, clientY: 200 });
    stop();
    target.dispatchEvent(new MouseEvent('contextmenu'));
    expect(show).toHaveBeenCalledTimes(1);
  });

  it('detaches both hover handlers', () => {
    const [target] = controls();
    const events: string[] = [];
    const record = (event: MouseEvent) => events.push(event.type);
    const stop = new HoverTracker(target).track(record, record);
    target.dispatchEvent(new MouseEvent('mouseenter'));
    target.dispatchEvent(new MouseEvent('mouseleave'));
    stop();
    target.dispatchEvent(new MouseEvent('mouseenter'));
    expect(events).toEqual(['mouseenter', 'mouseleave']);
  });

  it.each(['pixel', 'line', 'page'])('preserves %s wheel units and cancels on request', (mode) => {
    const deltaMode = ['pixel', 'line', 'page'].indexOf(mode);
    const handler = vi.fn(() => false);
    const stop = setupWheelListener(document, handler);
    const event = new WheelEvent('wheel', { cancelable: true, deltaX: 1, deltaY: -2, deltaMode });
    document.dispatchEvent(event);
    expect(handler).toHaveBeenCalledWith({ deltaMode: mode, deltaX: 1, deltaY: -2, deltaZ: 0 });
    expect(event.defaultPrevented).toBe(true);
    stop();
  });

  it('captures the event pointer ID and handles automatic loss and release', () => {
    const [target] = controls();
    target.dataset.naNodeId = '123';
    const capture = new PointerCapture();
    const set = vi.fn();
    const release = vi.fn();
    Object.assign(target, { setPointerCapture: set, releasePointerCapture: release, hasPointerCapture: () => true });
    expect(capture.capture(target, 5)).toBe(true);
    expect(set).toHaveBeenCalledWith(5);
    expect(capture.isCaptured()).toBe(true);
    target.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 5 }));
    expect(capture.isCaptured()).toBe(false);
    capture.capture(target, 7);
    capture.release();
    capture.release();
    expect(release).toHaveBeenCalledExactlyOnceWith(7);
  });

  it('does not claim capture where unsupported', () => {
    const [target] = controls();
    Object.assign(target, { setPointerCapture: undefined });
    const capture = new PointerCapture();
    expect(capture.capture(target, 1)).toBe(false);
    expect(capture.isCaptured()).toBe(false);
    capture.release();
  });
});

describe('clipboard', () => {
  it('round-trips Unicode through the host clipboard', async () => {
    await Clipboard.writeText('مرحبا');
    await expect(Clipboard.readText()).resolves.toBe('مرحبا');
  });

  it('reports unavailable APIs and propagates denied reads', async () => {
    await expect(Clipboard.readText({} as Navigator)).rejects.toThrow('unavailable');
    const nav = { clipboard: { readText: async () => { throw new Error('Denied'); } } } as unknown as Navigator;
    await expect(Clipboard.readText(nav)).rejects.toThrow('Denied');
  });
});
