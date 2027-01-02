import type { WebRenderer } from './renderer';

/** A renderer scopes global listeners to its own document. DOM targets scope them locally. */
export type WebInputTarget = EventTarget | Pick<WebRenderer, 'listen'>;
type Dispose = () => void;

function listen<K extends keyof DocumentEventMap>(
  target: WebInputTarget, type: K, handler: (event: DocumentEventMap[K]) => void,
): Dispose {
  const options = { passive: false };
  if ('listen' in target) return target.listen('document', type, handler, options);
  target.addEventListener(type, handler as EventListener, options);
  return () => target.removeEventListener(type, handler as EventListener);
}

function available(el: HTMLElement): boolean {
  if (!el.isConnected || el.matches(':disabled') || el.closest('[hidden],[inert]')) return false;
  const view = el.ownerDocument.defaultView;
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    const style = view?.getComputedStyle(node);
    if (style?.display === 'none' || style?.visibility === 'hidden') return false;
  }
  return true;
}

/** Explicit, wrapping focus order for a single group, such as a toolbar or dialog. */
export class KeyboardTraversal {
  private readonly entries = new Map<HTMLElement, number>();

  register(element: HTMLElement, tabIndex = element.tabIndex): Dispose {
    this.entries.set(element, tabIndex);
    return () => { this.entries.delete(element); };
  }

  next() { return this.move(1); }
  previous() { return this.move(-1); }

  /** Opt in to trapping Tab only while focus is on a registered control. */
  enable(target: WebInputTarget): Dispose {
    return listen(target, 'keydown', event => {
      if (event.key !== 'Tab' || event.defaultPrevented || event.isComposing ||
          event.altKey || event.metaKey || event.ctrlKey || !this.entries.has(event.target as HTMLElement)) return;
      if (this.move(event.shiftKey ? -1 : 1)) event.preventDefault();
    });
  }

  private move(step: 1 | -1): HTMLElement | null {
    const nodes = [...this.entries]
      .filter(([el, order]) => order >= 0 && available(el))
      .sort(([, a], [, b]) => (a || Infinity) - (b || Infinity))
      .map(([el]) => el);
    const current = nodes.findIndex(el => el.ownerDocument.activeElement === el);
    const start = current < 0 && step < 0 ? 0 : current;
    for (let i = 1; i <= nodes.length; i++) {
      const el = nodes[(start + i * step + nodes.length) % nodes.length]!;
      el.focus();
      if (el.ownerDocument.activeElement === el) return el;
    }
    return null;
  }
}

const modifiers = ['ctrl', 'alt', 'shift', 'meta'] as const;

/** Combos are space-separated, e.g. "ctrl shift s" or "Escape". */
export class Shortcuts {
  private readonly actions = new Map<string, (event: KeyboardEvent) => void>();

  register(combo: string, handler: (event: KeyboardEvent) => void, options: { preventDefault?: boolean } = {}): Dispose {
    const parts = combo.trim().toLowerCase().split(/\s+/);
    const key = parts.pop();
    if (!key || parts.some(part => !modifiers.some(mod => mod === part))) throw new Error('Invalid shortcut: ' + combo);
    const id = [...modifiers.filter(mod => parts.includes(mod)), key].join(' ');
    const action = (event: KeyboardEvent) => {
      if (options.preventDefault !== false) event.preventDefault();
      handler(event);
    };
    this.actions.set(id, action);
    return () => { if (this.actions.get(id) === action) this.actions.delete(id); };
  }

  enable(target: WebInputTarget = window): Dispose {
    return listen(target, 'keydown', event => {
      if (event.defaultPrevented || event.isComposing) return;
      const active = modifiers.filter(mod => event[(mod + 'Key') as 'ctrlKey' | 'shiftKey' | 'altKey' | 'metaKey']);
      const key = event.key === ' ' ? 'space' : event.key.toLowerCase();
      this.actions.get([...active, key].join(' '))?.(event);
    });
  }
}

export interface ContextMenuEvent {
  relatedNode: EventTarget | null;
  clientX: number;
  clientY: number;
}

export function setupContextMenu(target: WebInputTarget, show: (menu: ContextMenuEvent) => void): Dispose {
  return listen(target, 'contextmenu', event => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    show({ relatedNode: event.target, clientX: event.clientX, clientY: event.clientY });
  });
}

export class HoverTracker {
  constructor(private readonly target: HTMLElement) {}

  track(enter: (event: MouseEvent) => void, leave: (event: MouseEvent) => void): Dispose {
    this.target.addEventListener('mouseenter', enter);
    this.target.addEventListener('mouseleave', leave);
    return () => {
      this.target.removeEventListener('mouseenter', enter);
      this.target.removeEventListener('mouseleave', leave);
    };
  }
}

export interface WheelDelta {
  deltaX: number;
  deltaY: number;
  deltaZ: number;
  deltaMode: 'pixel' | 'line' | 'page';
}

/** Preserve the browser's units. Return false to cancel native scrolling. */
export function setupWheelListener(target: WebInputTarget, wheel: (delta: WheelDelta) => void | boolean): Dispose {
  return listen(target, 'wheel', event => {
    const deltaMode = event.deltaMode === 1 ? 'line' : event.deltaMode === 2 ? 'page' : 'pixel';
    const { deltaX, deltaY, deltaZ } = event;
    if (wheel({ deltaX, deltaY, deltaZ, deltaMode }) === false) event.preventDefault();
  });
}

/** Uses the browser's permission-gated text API. Permission failures propagate to the caller. */
export class Clipboard {
  static async readText(nav = globalThis.navigator): Promise<string> {
    if (!nav?.clipboard?.readText) throw new Error('Clipboard reading unavailable');
    return nav.clipboard.readText();
  }

  static async writeText(text: string, nav = globalThis.navigator): Promise<void> {
    if (!nav?.clipboard?.writeText) throw new Error('Clipboard writing unavailable');
    await nav.clipboard.writeText(text);
  }
}

/** Capture a pointer using its pointerdown event ID, never a DOM node ID. */
export class PointerCapture {
  private active?: { element: HTMLElement; id: number };
  private readonly lost = (event: PointerEvent) => {
    if (event.pointerId === this.active?.id) this.clear();
  };

  capture(element: HTMLElement, pointerId: number): boolean {
    if (!element.setPointerCapture || !element.releasePointerCapture) return false;
    this.release();
    element.setPointerCapture(pointerId);
    this.active = { element, id: pointerId };
    element.addEventListener('lostpointercapture', this.lost);
    return true;
  }

  isCaptured(): boolean {
    if (!this.active) return false;
    const { element, id } = this.active;
    return element.hasPointerCapture?.(id) ?? true;
  }

  release(): void {
    if (!this.active) return;
    const { element, id } = this.active;
    const captured = this.isCaptured();
    this.clear();
    if (captured) element.releasePointerCapture(id);
  }

  private clear() {
    this.active?.element.removeEventListener('lostpointercapture', this.lost);
    this.active = undefined;
  }
}
