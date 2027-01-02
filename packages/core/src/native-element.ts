/**
 * native-element.ts — Native element model (mirrors Rust `ViewNode` in
 * `crates/angnative-core/src/node.rs`).
 *
 * Every native node carries a unique 64-bit integer id (`node_id`), the
 * element tag, its Rust `NodeType`, parent/child links, properties, styles
 * and optional text content. This is the TS shadow tree that Angular's
 * custom renderer maintains before flushing mutations to the Rust host.
 */

import type { ElementContract } from '@angnative/contract/elements';
import type { StyleMap } from '@angnative/contract/style';

/** Unique 64-bit identifier for every native view node. */
export type NodeId = number;

/** Mirrors Rust `NodeType` (crates/angnative-core/src/node.rs). */
export type NativeNodeType =
  | 'View'
  | 'Text'
  | 'Button'
  | 'Image'
  | 'ScrollView'
  | 'TextInput'
  /** Untagged generic host node (no native view until it gets visual content). */
  | 'Custom'
  /** Tagged custom primitive, e.g. `Custom:na-list` — materialized by native shells. */
  | `Custom:${string}`;

export interface NativeElementProps {
  readonly [key: string]: unknown;
}

/**
 * Represents an active native node in the shadow tree.
 */
import { access } from './native-dom';

type Handler = ((event: any) => void) | { handleEvent(event: any): void };
const handlers = new WeakMap<NativeElement, Map<string, Map<Handler, () => void>>>();

export function unsubscribeElement(el: NativeElement) {
  const types = handlers.get(el);
  types?.forEach(entries => entries.forEach(stop => stop()));
  handlers.delete(el);
  access.delete(el);
}

export class NativeElement {
  readonly COMMENT_NODE = 8;
  /** Snapshot of direct children, including text and comments, in native order. */
  get childNodes(): NativeElement[] { return access.get(this)?.children(this) ?? []; }
  contains(node: unknown): boolean {
    if (node === this) return true;
    if (!(node instanceof NativeElement)) return false;
    const pending = this.childNodes;
    const seen = new Set<NativeElement>([this]);
    while (pending.length) {
      const child = pending.pop()!;
      if (child === node) return true;
      if (seen.has(child)) continue;
      seen.add(child);
      pending.push(...child.childNodes);
    }
    return false;
  }
  // Target-only native events. Capture and bubbling require host propagation.
  addEventListener(type: string, handler: Handler | null, options?: boolean | { once?: boolean }) {
    const bridge = access.get(this);
    if (!handler || !bridge) return;
    const types = handlers.get(this) ?? new Map<string, Map<Handler, () => void>>();
    const entries = types.get(type) ?? new Map<Handler, () => void>();
    if (entries.has(handler)) return;
    const once = typeof options === 'object' && options?.once;
    const stop = bridge.listen(this, type, event => {
      if (once) this.removeEventListener(type, handler);
      if (typeof handler === 'function') handler.call(this, event);
      else handler.handleEvent(event);
    });
    entries.set(handler, stop);
    types.set(type, entries);
    handlers.set(this, types);
  }

  removeEventListener(type: string, handler: Handler | null) {
    if (!handler) return;
    const entries = handlers.get(this)?.get(type);
    entries?.get(handler)?.();
    entries?.delete(handler);
  }

  get type(): string {
    return String(this.properties.get('type') ?? this.getAttribute('type') ?? (this.nodeName === 'INPUT' ? 'text' : ''));
  }
  set type(value: string) { access.get(this)?.property(this, 'type', value); }

  get value(): string { return String(this.properties.get('value') ?? ''); }
  set value(value: string) { access.get(this)?.property(this, 'value', String(value ?? '')); }
  get checked(): boolean { return this.properties.get('checked') === true; }
  set checked(value: boolean) { access.get(this)?.property(this, 'checked', !!value); }
  get disabled(): boolean { return this.properties.get('disabled') === true; }
  set disabled(value: boolean) { access.get(this)?.property(this, 'disabled', !!value); }

  get className(): string { return this.getAttribute('class') ?? ''; }
  set className(value: string) { this.setAttribute('class', value); }

  get classList() {
    const element = this;
    const tokens = () => new Set(element.className.split(/[\t\n\f\r ]+/).filter(Boolean));
    const change = (items: string[], add: boolean) => {
      const current = tokens();
      for (const item of items) {
        if (!item || /[\t\n\f\r ]/.test(item)) throw new Error('Invalid class token');
        if (add) current.add(item);
        else current.delete(item);
      }
      const result = [...current].join(' ');
      if (result !== element.className) element.className = result;
    };
    return {
      get length() { return tokens().size; },
      contains: (name: string) => tokens().has(name),
      add: (...items: string[]) => change(items, true),
      remove: (...items: string[]) => change(items, false),
      toggle(name: string, force?: boolean) {
        const add = force ?? !tokens().has(name);
        change([name], add);
        return add;
      },
      [Symbol.iterator]: () => tokens().values(),
    };
  }

  getAttribute(name: string): string | null {
    const value = (name === 'class' ? this.properties.get('class') : undefined) ?? this.properties.get('attr:' + name);
    return value == null ? null : String(value);
  }
  hasAttribute(name: string) { return this.getAttribute(name) !== null; }
  setAttribute(name: string, value: string) { access.get(this)?.attribute(this, name, String(value)); }
  removeAttribute(name: string) { access.get(this)?.attribute(this, name, null); }
  focus() { access.get(this)?.focus(this, true); }
  blur() { access.get(this)?.focus(this, false); }
  querySelectorAll(selector: string): NativeElement[] { return access.get(this)?.query(selector, this) ?? []; }
  querySelector(selector: string) { return this.querySelectorAll(selector)[0] ?? null; }
  getBoundingClientRect() {
    const { x, y, width, height } = access.get(this)?.rect(this) ?? { x: 0, y: 0, width: 0, height: 0 };
    return { x, y, width, height, left: x, top: y, right: x + width, bottom: y + height };
  }
  get offsetWidth() { return this.getBoundingClientRect().width; }
  get offsetHeight() { return this.getBoundingClientRect().height; }

  readonly id: NodeId;
  readonly tag: string;
  readonly nodeName: string;
  get tagName(): string | undefined { return this.nodeType === 1 ? this.nodeName : undefined; }
  /**
   * DOM-compatible numeric node kind used by Angular internals that test
   * `node.nodeType === 1` (notably the animation engine). Native view types
   * stay available as `nativeNodeType` for the command protocol and backends.
   */
  readonly nodeType: 1 | 3 | 8;
  readonly nativeNodeType: NativeNodeType;
  parentId: NodeId | null;
  readonly children: NodeId[];
  properties: Map<string, unknown>;
  styles: Map<string, string>;
  /**
   * Flat inline-style mirror for Angular internals that touch `element.style`
   * directly (for example animation cleanup). The renderer's `styles` map is
   * authoritative for the native tree; this object has no closures or cycles.
   */
  readonly style: Record<string, string>;
  private ownText: string | null = null;
  get textContent(): string | null {
    if (this.ownText !== null || this.children.length === 0 || !access.has(this)) return this.ownText;
    // Angular Material reads projected text through an enclosing span.
    // Walk the current tree so updates, moves and removals are visible immediately.
    const pending = this.childNodes.reverse();
    const seen = new Set<NativeElement>([this]);
    let text = '';
    while (pending.length) {
      const child = pending.pop()!;
      if (child.nodeType === this.COMMENT_NODE || seen.has(child)) continue;
      seen.add(child);
      if (child.ownText !== null) text += child.ownText;
      else pending.push(...child.childNodes.reverse());
    }
    return text;
  }
  set textContent(value: string | null) { this.ownText = value; }
  /** Numeric animation host id set by the renderer that created this node. */
  animationHostId: number;
  /** Native CSS engine node id (for layout integration). */
  _naNodeId?: number;

  constructor(id: NodeId, tag: string, nodeType: NativeNodeType, sourceName = tag) {
    // Preserve the template name even when input and textarea share a native widget.
    this.nodeName = tag === '#text' || tag === '#comment' ? tag : sourceName.toUpperCase();
    this.id = id;
    this.tag = tag;
    this.nativeNodeType = nodeType;
    this.nodeType = tag === '#text' ? 3 : tag === '#comment' ? 8 : 1;
    this.animationHostId = 0;
    this.parentId = null;
    this.children = [];
    this.properties = new Map();
    this.styles = new Map();
    this.style = {};
    this._naNodeId = undefined;
  }

  /** Apply a default style map (from the element contract). */
  applyDefaults(defaults: StyleMap): void {
    for (const [key, value] of Object.entries(defaults)) {
      if (!this.styles.has(key)) {
        this.styles.set(key, value);
        this.style[key] = value;
      }
    }
  }

  setStyle(key: string, value: string): void {
    this.styles.set(key, value);
    this.style[key] = value;
  }

  /**
   * Web Animations API entry point used by Angular's `WebAnimationsDriver`.
   * The implementation is a flat global hook keyed by numeric ids; storing a
   * renderer closure here would create a QuickJS object cycle.
   */
  animate(keyframes: unknown, options?: unknown): unknown {
    const globals = globalThis as unknown as Record<string, unknown>;
    const hook = globals['__angnativeAnimateElement'] as
      | ((hostId: number, nodeId: number, keyframes: unknown, options?: unknown) => unknown)
      | undefined;
    if (typeof hook !== 'function') return null;
    return hook(this.animationHostId, this.id, keyframes, options);
  }

  removeStyle(key: string): void {
    this.styles.delete(key);
    delete this.style[key];
  }

  setProperty(key: string, value: unknown): void {
    this.properties.set(key, value);
    // Reflect [id] and [attr.id] without changing the numeric native node handle.
    if (key === 'id') this.properties.set('attr:id', value);
    if (key === 'attr:id') this.properties.set('id', value);
  }

  removeProperty(key: string): void {
    this.properties.delete(key);
    if (key === 'id') this.properties.delete('attr:id');
    if (key === 'attr:id') this.properties.delete('id');
  }

  addChild(childId: NodeId): void {
    if (!this.children.includes(childId)) {
      this.children.push(childId);
    }
  }

  removeChildId(childId: NodeId): void {
    const idx = this.children.indexOf(childId);
    if (idx >= 0) {
      this.children.splice(idx, 1);
    }
  }

  setTextContent(text: string): void {
    this.textContent = text;
  }
}

/**
 * Registry of all live native elements, keyed by node id. Provides the
 * element-factory SPI used by the renderer (create / lookup / remove).
 */
export class ElementRegistry {
  private readonly elements = new Map<NodeId, NativeElement>();
  private nextId = 1;

  /** Allocate the next unique node id. */
  allocateId(): NodeId {
    return this.nextId++;
  }

  /** Register a newly created element. */
  register(element: NativeElement): void {
    if (this.elements.has(element.id)) {
      throw new Error(`Element with id ${element.id} already registered`);
    }
    this.elements.set(element.id, element);
  }

  /** Register an element with an explicit id (used by the fake backend / Rust host mirror). */
  registerWithId(element: NativeElement): void {
    if (this.elements.has(element.id)) {
      throw new Error(`Element with id ${element.id} already registered`);
    }
    this.elements.set(element.id, element);
    if (element.id >= this.nextId) {
      this.nextId = element.id + 1;
    }
  }

  /** Look up an element by id. Throws if missing (loud failure). */
  get(id: NodeId): NativeElement {
    const element = this.elements.get(id);
    if (!element) {
      throw new Error(`No native element with id ${id}`);
    }
    return element;
  }

  has(id: NodeId): boolean {
    return this.elements.has(id);
  }

  /** Remove an element and detach it from its parent's child list. */
  remove(id: NodeId): void {
    const element = this.elements.get(id);
    if (!element) return;
    if (element.parentId !== null) {
      const parent = this.elements.get(element.parentId);
      if (parent) parent.removeChildId(id);
    }
    this.elements.delete(id);
  }

  /** All live elements. */
  get all(): IterableIterator<NativeElement> {
    return this.elements.values();
  }

  size(): number {
    return this.elements.size;
  }
}
