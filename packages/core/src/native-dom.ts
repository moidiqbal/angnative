import type { NativeElement, ElementRegistry } from './native-element';

type Frame = { node_id: number; x: number; y: number; width: number; height: number };
type Rect = Omit<Frame, 'node_id'>;

export interface NativeAccess {
  children(el: NativeElement): NativeElement[];
  property(el: NativeElement, key: string, value: string | boolean): void;
  listen(el: NativeElement, type: string, callback: (event: any) => void): () => void;
  attribute(el: NativeElement, key: string, value: string | null): void;
  focus(el: NativeElement, state: boolean): void;
  rect(el: NativeElement): Rect;
  query(selector: string, parent?: NativeElement): NativeElement[];
}

export const access = new WeakMap<NativeElement, NativeAccess>();

// Each QuickJS realm has one active document. Older renderers can be
// destroyed out of order during navigation without restoring stale methods.
const realms = new WeakMap<object, { stack: NativeTree[]; restore: () => void }>();

/** Geometry is relative to the native root, in dp from the last layout. */
export class NativeTree {
  private frames = new Map<number, Frame>();
  constructor(private registry: ElementRegistry, private names: WeakMap<NativeElement, string>) {}

  rect(el: NativeElement): Rect {
    const frame = this.frames.get(el.id);
    if (!frame) return { x: 0, y: 0, width: 0, height: 0 };
    let { x, y } = frame;
    for (let parent = this.parent(el); parent; parent = this.parent(parent)) {
      const box = this.frames.get(parent.id);
      x += box?.x ?? 0;
      y += box?.y ?? 0;
    }
    return { x, y, width: frame.width, height: frame.height };
  }

  private parent(el: NativeElement) {
    return el.parentId !== null && this.registry.has(el.parentId) ? this.registry.get(el.parentId) : null;
  }

  query(selector: string, root?: NativeElement) {
    const matches: NativeElement[] = [];
    if (!/^[.#]?[\w-]+$/.test(selector)) return matches;
    const visit = (el: NativeElement) => {
      if (el !== root && el.nodeType === 1) {
        const ok = selector.startsWith('#') ? el.getAttribute('id') === selector.slice(1) :
          selector.startsWith('.') ? el.getAttribute('class')?.split(/\s+/).includes(selector.slice(1)) :
          this.names.get(el)?.toLowerCase() === selector.toLowerCase();
        if (ok) matches.push(el);
      }
      for (const id of el.children) if (this.registry.has(id)) visit(this.registry.get(id));
    };
    if (root) visit(root);
    else for (const el of this.registry.all) if (el.parentId === null) visit(el);
    return matches;
  }

  install(g: any): () => void {
    let realm = realms.get(g);
    if (!realm) {
      const stack: NativeTree[] = [];
      const restore: Array<() => void> = [];
      const replace = (obj: any, key: string, value: unknown) => {
        const descriptor = Object.getOwnPropertyDescriptor(obj, key);
        obj[key] = value;
        restore.push(() => {
          if (obj[key] !== value) return;
          if (descriptor) Object.defineProperty(obj, key, descriptor);
          else delete obj[key];
        });
      };
      replace(g, '__angnativeFrames', (rows: Frame[]) => {
        const active = stack[stack.length - 1];
        if (active) active.frames = new Map(rows.map(row => [row.node_id, row]));
      });
      const doc = g.document;
      if (doc) {
        for (const key of ['getElementById', 'querySelector', 'querySelectorAll']) {
          const original = doc[key];
          replace(doc, key, (selector: string) => {
            const active = stack[stack.length - 1];
            const matches = active?.query(key === 'getElementById' ? '#' + selector : selector);
            if (!matches?.length) return original?.call(doc, selector) ?? (key === 'querySelectorAll' ? [] : null);
            return key === 'querySelectorAll' ? matches : matches[0];
          });
        }
      }
      realm = { stack, restore: () => restore.forEach(fn => fn()) };
      realms.set(g, realm);
    }
    const current = realm;
    current.stack.push(this);
    return () => {
      const index = current.stack.indexOf(this);
      if (index < 0) return;
      current.stack.splice(index, 1);
      if (!current.stack.length) {
        current.restore();
        realms.delete(g);
      }
    };
  }
}
