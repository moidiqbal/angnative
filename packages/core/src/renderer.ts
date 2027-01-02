/**
 * renderer.ts — AngNative custom Angular `Renderer2` (Architecture §3.1).
 *
 * One renderer, written once, above the element-factory SPI
 * (`ElementRegistry`). No per-platform forks — the same renderer is used by
 * the TypeScript fake backend and by the Rust host.
 *
 * Every DOM-ish operation Angular performs (including AOT-compiled
 * `ɵɵ*` instructions) is translated into a `ViewMutation` (see
 * `crates/angnative-core/src/mutation.rs` / the command protocol in
 * `@angnative/contract`). Mutations are batched per change detection tick
 * and flushed through the injected `onFlush` callback — a single FFI/
 * message-queue call to the Rust host.
 *
 * Unknown property/style writes THROW (spec §5.3) — a silent device failure
 * becomes a loud test failure.
 */

import {
  Injectable,
  InjectionToken,
  Renderer2,
  RendererFactory2,
  RendererStyleFlags2,
  type RendererType2,
} from '@angular/core';

/** Angular no longer exports RenderDebugInfo in v22; keep the slot untyped. */
type RenderDebugInfo = unknown;
import { DirectionResolver, isDirectional } from './direction';
import { componentRules, computeStyles, hasVariable, isCustomProperty, parseDeclarations, type StyleDeclarations } from './component-styles';
import type { ElementContract } from '@angnative/contract/elements';
import { ELEMENT_TAGS, getContract, isKnownElement } from '@angnative/contract/elements';

/** Injection token for AngNative renderer factory. */
export const ANGNATIVE_RENDERER_FACTORY = new InjectionToken<RendererFactory2>('ANGNATIVE_RENDERER_FACTORY', {
  providedIn: 'root',
  factory: () => new AngNativeRendererFactory2(),
});
import type { StyleMap } from '@angnative/contract/style';
import {
  getStyleProperty,
  validateStyleMap,
  parseStyleValue,
} from '@angnative/contract/style';
import type { Command } from '@angnative/contract/protocol';
import { createBatch, encodeBatch } from '@angnative/contract/protocol';
import {
  NativeElement,
  type NativeNodeType,
  type NodeId,
  ElementRegistry,
} from './native-element';
import {
  createNativeAnimationPlayer,
  registerAnimationHost,
  unregisterAnimationHost,
  type AnimationHost,
} from './animation';

let nextAnimationHostId = 1;

/** Hook the renderer uses to flush a command batch to the backend. */
export interface FlushHandler {
  /** Called once per change detection tick with the encoded JSON batch. */
  onFlush(batchJson: string): void;
}

/** Options for constructing the AngNative renderer. */
export interface AngNativeRendererOptions {
  /** Element contract registry (validates tags/styles). Defaults to the built-in set. */
  contracts?: Map<string, ElementContract>;
  /** Map application-specific selectors to canonical native primitives. */
  elementAdapters?: Readonly<Record<string, string>>;
  /** Flush handler — required to actually push mutations to a backend. */
  flush?: FlushHandler;
}

/**
 * Tag → Rust NodeType mapping. Mirrors `NodeType::from_tag` in
 * `crates/angnative-core/src/node.rs`, canonicalized to the `na-*` prefix.
 *
 * Canonical list/switch/spinner/chart primitives are tagged custom nodes on
 * the wire (`Custom:na-list`, `Custom:na-switch`,
 * `Custom:na-activity-indicator`, `Custom:na-candlestick`) so native shells can
 * materialize them, unlike the untagged generic `Custom`.
 */
export function tagToNodeType(tag: string): NativeNodeType {
  switch (tag.toLowerCase()) {
    case 'na-view':
    case 'native-view':
    case 'view':
    case 'div':
      return 'View';
    case 'na-text':
    case 'native-text':
    case 'text':
    case 'span':
    case 'p':
      return 'Text';
    case 'na-button':
    case 'native-button':
    case 'button':
    case 'na-pressable':
      return 'Button';
    case 'na-image':
    case 'native-image':
    case 'image':
    case 'img':
      return 'Image';
    case 'na-scroll-view':
    case 'native-scroll':
    case 'scroll':
    case 'scrollview':
      return 'ScrollView';
    case 'na-text-input':
    case 'native-input':
    case 'input':
      return 'TextInput';
    case 'na-list':
      return 'Custom:na-list';
    case 'na-switch':
      return 'Custom:na-switch';
    case 'na-activity-indicator':
      return 'Custom:na-activity-indicator';
    case 'na-candlestick':
      return 'Custom:na-candlestick';
    case 'na-data-grid':
      return 'Custom:na-data-grid';
    case 'na-chart':
      return 'Custom:na-chart';
    case 'na-calendar':
      return 'Custom:na-calendar';
    case 'na-rich-text':
      return 'Custom:na-rich-text';
    case 'na-card':
      return 'Custom:na-card';
    default:
      return 'Custom';
  }
}

/**
 * Canonical element tag. Converts legacy HTML/Angular selector strings to
 * canonical `na-*` tags. Used by `selectRootElement` when Angular passes
 * component selectors during AOT bootstrap.
 */
export function canonicalElementTag(tag: string): string {
  switch (tag.toLowerCase()) {
    case 'native-view':
    case 'view':
    case 'div':
    case 'mat-card':
    case 'mat-card-content':
    case 'mat-card-actions':
    case 'mat-toolbar':
    case 'mat-form-field':
    case 'main':
    case 'section':
    case 'article':
    case 'header':
    case 'footer':
    case 'nav':
    case 'form':
    case 'fieldset':
    case 'ul':
    case 'ol':
    case 'li':
      return ELEMENT_TAGS.view;
    case 'native-text':
    case 'text':
    case 'span':
    case 'p':
    case 'mat-label':
    case 'mat-hint':
    case 'mat-error':
    case 'mat-card-title':
    case 'mat-card-subtitle':
    case 'label':
    case 'strong':
    case 'em':
    case 'small':
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return ELEMENT_TAGS.text;
    case 'native-image':
    case 'image':
    case 'img':
      return ELEMENT_TAGS.image;
    case 'native-scroll-view':
    case 'scroll-view':
      return ELEMENT_TAGS.scrollView;
    case 'native-text-input':
    case 'text-input':
    case 'input':
    case 'textarea':
      return ELEMENT_TAGS.textInput;
    case 'na-button':
    case 'native-button':
    case 'button':
    case 'na-pressable':
      return ELEMENT_TAGS.pressable;
    case 'na-list':
      return ELEMENT_TAGS.list;
    case 'na-switch':
      return ELEMENT_TAGS.switch;
    case 'mat-spinner':
    case 'mat-progress-spinner':
    case 'na-activity-indicator':
      return ELEMENT_TAGS.activityIndicator;
    case 'na-candlestick':
      return ELEMENT_TAGS.candlestick;
    default:
      // Unknown tags pass through unchanged (will become `Custom` nodes)
      return tag;
  }
}

/**
 * AngNative's custom `Renderer2`. Translates Angular template operations
 * (including AOT-compiled `ɵɵ*` instructions) into native view mutations
 * and batches them for flush.
 */
import { unsubscribeElement } from './native-element';
import { access, NativeTree, type NativeAccess } from './native-dom';

export class AngNativeRenderer implements Renderer2, AnimationHost {
  private readonly nativeAccess: NativeAccess;
  private readonly restoreDom?: () => void;
  readonly animationHostId: number;
  private readonly registry: ElementRegistry;
  private readonly flush: FlushHandler | null;
  private readonly mutations: Command[] = [];
  private readonly listeners = new Map<number, (event: any) => boolean | void>();
  /** `${nodeId}:${eventName}` → listener ids, for native event dispatch. */
  private readonly listenerIndex = new Map<string, Set<number>>();
  private nextListenerId = 1;
  /** Synthetic root used when Angular passes a null host (e.g. router views). */
  private readonly rootElement: NativeElement;
  readonly data: { [key: string]: any } = {};
  destroyNode: ((node: any) => void) | null = (node) => this.destroyNativeNode(node);
  private readonly scopes = new WeakMap<NativeElement, ReturnType<typeof componentRules>>();
  private readonly names = new WeakMap<NativeElement, string>();
  private readonly applied = new WeakMap<NativeElement, Map<string, string>>();
  private readonly inline = new WeakMap<NativeElement, StyleDeclarations>();
  private viewport = (globalThis as any).__angnativeWidth ?? globalThis.innerWidth ?? 0;
  private styled = false;
  private styleDirty = false;
  private readonly direction = new DirectionResolver();
  private frameId = 0;
  private flushed = false;

  constructor(private readonly options: AngNativeRendererOptions = {}) {
    this.registry = new ElementRegistry();
    const tree = new NativeTree(this.registry, this.names);
    this.nativeAccess = {
      property: (el, key, value) => { this.setProperty(el, key, value); this.flushBatch(); },
      listen: (el, type, callback) => this.listen(el, type, callback),
      attribute: (el, key, value) => {
        if (value === null) this.removeAttribute(el, key);
        else this.setAttribute(el, key, value);
        this.flushBatch();
      },
      focus: (el, state) => { this.setProperty(el, 'nativeFocus', state); this.flushBatch(); },
      query: (selector, parent) => tree.query(selector, parent),
      children: el => el.children.map(id => this.registry.get(id)).filter((node): node is NativeElement => !!node),
      rect: el => tree.rect(el),
    };
    if (typeof (globalThis as any).na_dispatchBatch === 'function' && !globalThis.document?.defaultView) {
      this.restoreDom = tree.install(globalThis);
    }
    if (typeof (globalThis as any).na_dispatchBatch === 'function') {
      (globalThis as any).__angnativeResize = (width: number) => this.resize(width);
    }
    this.animationHostId = nextAnimationHostId++;
    registerAnimationHost(this);
    this.flush = options.flush ?? null;
    // Router/embedded views may pass a null parent host. Anchor them to a
    // synthetic root so appendChild/insertBefore never throw.
    this.rootElement = new NativeElement(0, '#root', 'View');
    this.rootElement.animationHostId = this.animationHostId;

    // In native QuickJS, `na_onEvent(listenerId, payload)` is the single
    // entry point from Rust. Route it back to this renderer's Angular
    // callbacks. The shim defines na_onEvent; the renderer installs the hook.
    const g = globalThis as any;
    g.__angnativeDispatchListener = (listenerId: number, payloadJson: string) => {
      let event: any = payloadJson;
      try {
        event = JSON.parse(payloadJson);
      } catch {
        // keep the raw string for non-JSON payloads
      }
      this.dispatchEvent(listenerId, event);
    };
  }

  /**
   * AnimationHost implementation. Called through the flat global hook from
   * `NativeElement.animate`; the returned player writes styles back through
   * this renderer so every interpolated frame becomes a native mutation.
   */
  animateElement(nodeId: number, keyframes: unknown, options?: unknown): unknown {
    const element = this.registry.get(nodeId);
    if (!element) return null;
    return createNativeAnimationPlayer(
      nodeId,
      keyframes,
      options,
      (property, value) => this.setStyle(element, property, value),
    );
  }

  /* ---------- lifecycle ---------- */

  destroy(): void {
    for (const element of this.registry.all) unsubscribeElement(element);
    this.restoreDom?.();
    unregisterAnimationHost(this);
    this.mutations.length = 0;
    this.listeners.clear();
    this.listenerIndex.clear();
    this.frameId = 0;
    this.flushed = false;
  }

  /* ---------- creation ---------- */

  createElement(name: string, namespace?: string | null, debugInfo?: RenderDebugInfo): any;
  /** Legacy AngNative overload: createElement(parent, tagName). */
  createElement(parent: any, name: string): any;
  createElement(
    nameOrParent: any,
    nameOrNamespace?: any,
    _debugInfo?: RenderDebugInfo,
  ): any {
    // AOT calls createElement(tagName); legacy callers pass (parent, tagName).
    const parent = typeof nameOrParent === 'string' ? null : nameOrParent;
    const name = typeof nameOrParent === 'string' ? nameOrParent : nameOrNamespace;
    if (typeof name !== 'string') {
      throw new TypeError('createElement requires an element name');
    }
    const adapters = this.options.elementAdapters;
    const adapted = adapters && Object.prototype.hasOwnProperty.call(adapters, name) ? adapters[name] : null;
    const mappedTag = canonicalElementTag(adapted ?? name);
    // Unknown `na-*` tags are real mistakes — fail loudly (§5.3).
    if (!isKnownElement(mappedTag) && name.toLowerCase().startsWith('na-')) {
      throw new Error(
        `Unknown element "${name}". Use a canonical na-* tag (e.g. na-view, na-text).`,
      );
    }
    // Angular creates host elements for custom component selectors (e.g.
    // `<demo-counter>`). Those are generic layout containers, not native
    // primitives — map them to `na-view` instead of failing bootstrap.
    const canonicalTag = isKnownElement(mappedTag) ? mappedTag : ELEMENT_TAGS.view;

    const contract = getContract(canonicalTag)!;
    const nodeType = tagToNodeType(canonicalTag);
    const id = this.registry.allocateId();

    const element = new NativeElement(id, canonicalTag, nodeType, name);
    element.animationHostId = this.animationHostId;
    this.names.set(element, name);
    access.set(element, this.nativeAccess);
    element.applyDefaults(contract.defaultStyles);
    this.registry.register(element);
    this.recordMutation({ kind: 'CreateNode', id, nodeType });

    // Parent linkage (legacy overload and AOT parent-aware calls).
    if (parent && typeof parent === 'object' && 'id' in parent) {
      const parentId = (parent as NativeElement).id;
      if (this.registry.has(parentId)) {
        const parentEl = this.registry.get(parentId);
        parentEl.addChild(id);
        element.parentId = parentId;
        this.recordMutation({
          kind: 'InsertChild',
          parentId,
          childId: id,
          index: parentEl.children.length - 1,
        });
      }
    }

    return element;
  }

  createComment(value: string, debugInfo?: RenderDebugInfo): any {
    // Comments are not native nodes; return a lightweight marker node.
    const id = this.registry.allocateId();
    const element = new NativeElement(id, '#comment', 'Custom');
    element.animationHostId = this.animationHostId;
    element.setTextContent(value);
    this.registry.register(element);
    this.recordMutation({
      kind: 'CreateNode',
      id,
      nodeType: 'Custom',
    });
    this.recordMutation({ kind: 'SetTextContent', id, text: value });
    this.maybeFlush();
    return element;
  }

  createText(value: string, debugInfo?: RenderDebugInfo): any {
    const id = this.registry.allocateId();
    const element = new NativeElement(id, '#text', 'Text');
    element.setTextContent(value);
    this.registry.register(element);
    this.recordMutation({
      kind: 'CreateNode',
      id,
      nodeType: 'Text',
    });
    this.recordMutation({ kind: 'SetTextContent', id, text: value });
    this.maybeFlush();
    return element;
  }

  /* ---------- tree mutation ---------- */

  appendChild(parent: any, newChild: any): void {
    const parentEl = this.asElement(parent);
    const childEl = this.asElement(newChild);

    // Detach from previous parent if re-parenting.
    if (childEl.parentId !== null && childEl.parentId !== parentEl.id) {
      const oldParent = this.parentById(childEl.parentId);
      oldParent.removeChildId(childEl.id);
      this.recordMutation({
        kind: 'RemoveChild',
        parentId: childEl.parentId,
        childId: childEl.id,
      });
    }

    childEl.parentId = parentEl.id;
    parentEl.addChild(childEl.id);

    this.recordMutation({
      kind: 'InsertChild',
      parentId: parentEl.id,
      childId: childEl.id,
      index: parentEl.children.length - 1,
    });

    this.maybeFlush();
  }

  insertBefore(parent: any, newChild: any, refChild: any): void {
    const parentEl = this.asElement(parent);
    const childEl = this.asElement(newChild);
    const refEl = this.asElement(refChild);

    if (childEl.parentId !== null && childEl.parentId !== parentEl.id) {
      const oldParent = this.parentById(childEl.parentId);
      oldParent.removeChildId(childEl.id);
      this.recordMutation({
        kind: 'RemoveChild',
        parentId: childEl.parentId,
        childId: childEl.id,
      });
    }

    childEl.parentId = parentEl.id;
    if (childEl === refEl) return;
    parentEl.removeChildId(childEl.id);
    const idx = parentEl.children.indexOf(refEl.id);
    if (idx < 0) {
      parentEl.addChild(childEl.id);
    } else {
      parentEl.children.splice(idx, 0, childEl.id);
    }

    this.recordMutation({
      kind: 'InsertChild',
      parentId: parentEl.id,
      childId: childEl.id,
      index: idx < 0 ? parentEl.children.length - 1 : idx,
    });

    this.maybeFlush();
  }

  removeChild(parent: any, oldChild: any): void {
    const childEl = this.asElement(oldChild);
    if (!childEl || childEl.parentId === null) {
      return;
    }

    let parentEl = (parent === null || parent === undefined)
      ? null
      : this.asElement(parent);

    if (!parentEl || parentEl.id === 0 || parentEl.id !== childEl.parentId) {
      // Angular Router / ViewContainerRef often passes null or an outlet anchor
      // as the parent when deactivating component views. Resolve the real parent.
      parentEl = this.parentById(childEl.parentId);
    }

    if (!parentEl) return;

    childEl.parentId = null;
    parentEl.removeChildId(childEl.id);

    this.recordMutation({
      kind: 'RemoveChild',
      parentId: parentEl.id,
      childId: childEl.id,
    });

    this.maybeFlush();
  }

  selectRootElement(
    selectorOrNode: string | any,
    preserveContent = false,
  ): any {
    // No DOM in native mode. If a NativeElement is passed, use it as the root.
    if (selectorOrNode && typeof selectorOrNode === 'object' && 'id' in selectorOrNode) {
      return selectorOrNode;
    }
    // If a selector string is given (e.g. the component selector from AOT),
    // create a generic native root container for it.
    if (typeof selectorOrNode === 'string') {
      const id = this.registry.allocateId();
      const element = new NativeElement(id, selectorOrNode, 'Custom');
      this.names.set(element, selectorOrNode);
      this.registry.register(element);
      this.recordMutation({ kind: 'CreateNode', id, nodeType: 'Custom' });
      this.maybeFlush();
      return element;
    }
    return selectorOrNode;
  }

  parentNode(node: any): any {
    const el = this.asElement(node);
    if (el.parentId === null) return null;
    return this.parentById(el.parentId);
  }

  nextSibling(node: any): any {
    const el = this.asElement(node);
    if (el.parentId === null) return null;
    const parent = this.parentById(el.parentId);
    const idx = parent.children.indexOf(el.id);
    if (idx < 0 || idx === parent.children.length - 1) return null;
    const nextId = parent.children[idx + 1];
    return nextId === undefined ? null : this.registry.get(nextId);
  }

  /* ---------- attributes / classes / styles ---------- */

  setAttribute(
    el: any,
    name: string,
    value: string,
    namespace?: string,
  ): void {
    const element = this.asElement(el);
    if (name === 'style') {
      const declarations = parseDeclarations(value.replace(/\/\*[\s\S]*?\*\//g, ''));
      for (const key of this.inline.get(element)?.values.keys() ?? []) {
        if (!declarations.values.has(key)) this.removeStyle(element, key);
      }
      declarations.values.forEach((v, key) => this.writeInline(element, key, v, declarations.important.has(key)));
    }
    if (name === 'class') element.setProperty('class', value);
    element.setProperty(`attr:${name}`, value);
    this.recordMutation({
      kind: 'SetProperty',
      id: element.id,
      key: `attr:${name}`,
      value,
    });
    this.maybeFlush();
  }

  removeAttribute(el: any, name: string, namespace?: string): void {
    const element = this.asElement(el);
    if (name === 'style') {
      for (const key of this.inline.get(element)?.values.keys() ?? []) this.removeStyle(element, key);
    }
    if (name === 'class') element.removeProperty('class');
    element.removeProperty(`attr:${name}`);
    this.recordMutation({
      kind: 'SetProperty',
      id: element.id,
      key: `attr:${name}`,
      value: null,
    });
    this.maybeFlush();
  }

  addClass(el: any, name: string): void {
    const element = this.asElement(el);
    const current = (element.properties.get('class') as string | undefined) ?? '';
    const classes = current ? current.split(/\s+/) : [];
    if (!classes.includes(name)) {
      classes.push(name);
      element.setProperty('class', classes.join(' '));
      this.recordMutation({
        kind: 'SetProperty',
        id: element.id,
        key: 'class',
        value: classes.join(' '),
      });
      this.maybeFlush();
    }
  }

  removeClass(el: any, name: string): void {
    const element = this.asElement(el);
    const current = (element.properties.get('class') as string | undefined) ?? '';
    const classes = current ? current.split(/\s+/) : [];
    const filtered = classes.filter((c) => c !== name);
    element.setProperty('class', filtered.join(' '));
    this.recordMutation({
      kind: 'SetProperty',
      id: element.id,
      key: 'class',
      value: filtered.join(' '),
    });
    this.maybeFlush();
  }

  setStyle(
    el: any,
    style: string,
    value: any,
    flags?: RendererStyleFlags2,
  ): void {
    const element = this.asElement(el);
    // Validate + canonicalize against the style table (§5.3: unknown → throw).
    const raw = String(value ?? '');
    const canonical = isCustomProperty(style) || (getStyleProperty(style) && hasVariable(raw))
      ? raw : parseStyleValue(style, raw);
    // Angular AOT emits kebab keys (`flex-direction`); the native style table
    // and Rust layout host use camelCase. Emit the canonical key everywhere.
    const key = getStyleProperty(style)?.name ?? style;
    this.writeInline(element, key, canonical, !!((flags ?? 0) & RendererStyleFlags2.Important));
  }

  private writeInline(element: NativeElement, key: string, canonical: string, important: boolean): void {
    const inline = this.inline.get(element) ?? { values: new Map<string, string>(), important: new Set<string>() };
    inline.values.set(key, canonical);
    if (important) inline.important.add(key);
    else inline.important.delete(key);
    this.inline.set(element, inline);
    if (isCustomProperty(key) || hasVariable(canonical)) {
      this.styled = this.styleDirty = true;
      return;
    }
    // Re-evaluate scoped properties before emitting any lower-priority value.
    if (this.applied.get(element)?.has(key)) { this.styleDirty = true; return; }
    element.setStyle(key, canonical);
    if (isDirectional(key)) { this.direction.enabled = this.direction.dirty = true; return; }
    this.recordMutation({
      kind: 'SetStyle',
      id: element.id,
      key,
      value: canonical,
    });
    this.maybeFlush();
  }

  removeStyle(el: any, style: string, flags?: RendererStyleFlags2): void {
    const element = this.asElement(el);
    const key = getStyleProperty(style)?.name ?? style;
    const inline = this.inline.get(element);
    inline?.values.delete(key);
    inline?.important.delete(key);
    if (isCustomProperty(key)) { this.styleDirty = true; return; }
    if (this.applied.get(element)?.has(key)) { this.styleDirty = true; return; }
    element.removeStyle(key);
    if (isDirectional(key)) { this.direction.enabled = this.direction.dirty = true; return; }
    this.recordMutation({
      kind: 'SetStyle',
      id: element.id,
      key,
      value: '',
    });
    this.maybeFlush();
  }

  /* ---------- properties / text ---------- */

  setProperty(el: any, name: string, value: any): void {
    const element = this.asElement(el);
    element.setProperty(name, value);
    this.recordMutation({
      kind: 'SetProperty',
      id: element.id,
      key: name,
      value,
    });
    this.maybeFlush();
  }

  setValue(node: any, value: string): void {
    const element = this.asElement(node);
    element.setTextContent(value);
    this.recordMutation({
      kind: 'SetTextContent',
      id: element.id,
      text: value,
    });
    this.maybeFlush();
  }

  /* ---------- events ---------- */

  listen(
    target: 'window' | 'document' | 'body' | any,
    eventName: string,
    callback: (event: any) => boolean | void,
    _options?: { capture?: boolean; once?: boolean; passive?: boolean },
  ): () => void {
    let element: NativeElement | null = null;
    if (target === 'window' || target === 'document' || target === 'body') {
      // Global listeners are recorded against a synthetic root (id 0).
      element = null;
    } else {
      element = this.asElement(target);
    }

    const listenerId = this.nextListenerId++;
    const formEvent = element && ['input', 'change', 'blur', 'focus'].includes(eventName);
    this.listeners.set(listenerId, formEvent && element ? event => {
      // Android has already applied the edit. Update the shadow value without
      // sending a SetProperty back to EditText and disturbing the cursor.
      const target = event?.target;
      if (typeof target?.value === 'string') element.setProperty('value', target.value);
      if (typeof target?.checked === 'boolean') element.setProperty('checked', target.checked);
      return callback(event);
    } : callback);
    const nodeKey = `${element ? element.id : 0}:${eventName}`;
    let indexed = this.listenerIndex.get(nodeKey);
    if (!indexed) {
      indexed = new Set<number>();
      this.listenerIndex.set(nodeKey, indexed);
    }
    indexed.add(listenerId);

    // Register with the native runtime's single event registry (QuickJS only;
    // the global is absent in Node tests). Rust dispatch_event then calls
    // na_onEvent -> __angnativeDispatchListener -> this.dispatchEvent.
    const nativeAdd = (globalThis as any).na_addEventListener;
    if (typeof nativeAdd === 'function') {
      nativeAdd(element ? element.id : 0, eventName, listenerId);
    }

    this.recordMutation({
      kind: 'SetProperty',
      id: element ? element.id : 0,
      key: `listener:${eventName}:${listenerId}`,
      value: { eventName, listenerId },
    });

    this.maybeFlush();

    return () => {
      // Remove the listener registration.
      if (element) {
        element.removeProperty(`listener:${eventName}:${listenerId}`);
      }
      this.listeners.delete(listenerId);
      const nodeKey = `${element ? element.id : 0}:${eventName}`;
      this.listenerIndex.get(nodeKey)?.delete(listenerId);
      if (this.listenerIndex.get(nodeKey)?.size === 0) {
        this.listenerIndex.delete(nodeKey);
      }
      this.recordMutation({
        kind: 'SetProperty',
        id: element ? element.id : 0,
        key: `listener:${eventName}:${listenerId}`,
        value: null,
      });
      this.maybeFlush();
    };
  }

  /** Dispatch a native event to a listener registered by Angular. */
  dispatchEvent(listenerId: number, event: any): boolean | void {
    return this.listeners.get(listenerId)?.(event);
  }

  /**
   * Route an event coming from a native view to every Angular listener
   * registered on that node for the given event name.
   */
  dispatchNativeEvent(nodeId: number, eventName: string, event: any): boolean {
    const ids = this.listenerIndex.get(`${nodeId}:${eventName}`);
    if (!ids || ids.size === 0) return false;
    for (const id of [...ids]) {
      this.dispatchEvent(id, event);
    }
    return true;
  }

  private destroyNativeNode(node: any): void {
    if (!(node instanceof NativeElement) || !this.registry.has(node.id)) return;
    if (node.parentId !== null && this.registry.has(node.parentId)) {
      const parent = this.registry.get(node.parentId);
      parent.removeChildId(node.id);
      this.recordMutation({ kind: 'RemoveChild', parentId: parent.id, childId: node.id });
      this.maybeFlush();
    }
    // Angular can destroy a projected parent before its child views.
    if (node.parentId === 0) this.rootElement.removeChildId(node.id);
    for (const id of node.children) {
      if (!this.registry.has(id)) continue;
      const child = this.registry.get(id);
      if (child.parentId === node.id) child.parentId = null;
    }
    unsubscribeElement(node);
    this.registry.remove(node.id);
    this.recordMutation({ kind: 'RemoveNode', id: node.id });
    this.maybeFlush();
  }

  /* ---------- internals ---------- */

  private parentById(id: number): NativeElement {
    return id === 0 ? this.rootElement : this.registry.get(id);
  }

  private asElement(node: any): NativeElement {
    if (node === null || node === undefined) return this.rootElement;
    if (node instanceof NativeElement) return node;
    if (node && typeof node === 'object' && 'id' in node) {
      return this.registry.get((node as NativeElement).id);
    }
    throw new Error(`Not a native element: ${JSON.stringify(node)}`);
  }

  private recordMutation(mutation: Command): void {
    if (mutation.kind === 'SetProperty' && ['dir', 'attr:dir'].includes(mutation.key)) {
      this.direction.enabled = this.direction.dirty = true;
    }
    if (this.direction.enabled && (mutation.kind === 'InsertChild' || mutation.kind === 'RemoveChild' ||
        (mutation.kind === 'SetStyle' && /^(margin|padding)/.test(mutation.key)))) this.direction.dirty = true;
    this.mutations.push(mutation);
  }

  /**
   * Per-operation auto-flush is intentionally disabled: mutations must stay in
   * the batch until `RendererFactory2.end()` calls `flushBatch()`. Flushing on
   * every operation would split one change-detection tick into many batches
   * and break the protocol's frame semantics. Kept as a no-op hook so AOT
   * call sites don't need changes if a future host requires eager flushes.
   */
  private maybeFlush(): void {
    // no-op — see comment above
  }

  scope(host: NativeElement, styles: string[]): void {
    if (!host) return;
    this.styleDirty = true;
    this.scopes.set(host, styles.length ? componentRules(styles) : []);
    if (styles.length) this.styled = true;
  }

  resize(width: number): void {
    if (width === this.viewport) return;
    this.viewport = width;
    this.styleDirty = true;
    this.flushBatch();
  }

  private applyComponentStyles(): void {
    // Nodes may be constructed before their parent or reparented on reuse.
    // Compute a parent's variables once, before any of its descendants.
    const ordered: NativeElement[] = [];
    const seen = new Set<NativeElement>();
    for (const node of this.registry.all) {
      const chain: NativeElement[] = [];
      let current: NativeElement | null = node;
      while (current && !seen.has(current)) {
        seen.add(current);
        chain.push(current);
        current = this.parentNode(current);
      }
      while (chain.length) ordered.push(chain.pop()!);
    }
    const variables = new Map<NativeElement, ReadonlyMap<string, string>>();
    for (const el of ordered) {
      const tag = this.names.get(el);
      if (!tag) continue;
      let parent = this.parentNode(el);
      const inherited = variables.get(parent);
      const ancestors = [];
      while (parent && !this.scopes.has(parent)) {
        const parentTag = this.names.get(parent);
        if (parentTag) ancestors.push({
          tag: parentTag,
          classes: String(parent.properties.get('class') ?? parent.properties.get('attr:class') ?? '').split(/\s+/),
        });
        parent = this.parentNode(parent);
      }
      const rules = parent && this.scopes.get(parent);
      const previous = this.applied.get(el);
      const inline = this.inline.get(el);
      if (!rules?.length && !previous && !inline) {
        if (inherited) variables.set(el, inherited);
        continue;
      }
      const classes = String(el.properties.get('class') ?? el.properties.get('attr:class') ?? '').split(/\s+/);
      const computed = computeStyles(rules ?? [], tag, classes, this.viewport, ancestors, inline, inherited);
      variables.set(el, computed.variables);
      const next = computed.styles;
      for (const key of new Set([...(previous?.keys() ?? []), ...next.keys()])) {
        // Shadow defaults may differ from host defaults. Emit the first matched
        // declaration even if it already appears in the local style map.
        if (previous?.get(key) === next.get(key) && el.styles.get(key) === next.get(key)) continue;
        if (isDirectional(key)) {
          this.direction.enabled = this.direction.dirty = true;
          if (next.has(key)) el.setStyle(key, next.get(key)!);
          else el.removeStyle(key);
          continue;
        }
        const value = next.get(key) ?? getStyleProperty(key)!.initial;
        el.setStyle(key, value);
        this.recordMutation({ kind: 'SetStyle', id: el.id, key, value });
      }
      this.applied.set(el, next);
    }
  }

  /** Manually flush the current batch (call at end of change detection tick). */
  flushBatch(): void {
    if (this.styled && (this.styleDirty || this.mutations.some(cmd =>
      cmd.kind === 'InsertChild' || cmd.kind === 'RemoveChild' || cmd.kind === 'SetStyle' ||
      (cmd.kind === 'SetProperty' && (cmd.key === 'class' || cmd.key === 'attr:class'))
    ))) {
      this.applyComponentStyles();
      this.styleDirty = false;
    }
    this.direction.apply(this.registry, (id, key, value) =>
      this.mutations.push({ kind: 'SetStyle', id, key, value }));
    if (this.mutations.length === 0 || !this.flush) return;
    const batch = createBatch(this.frameId++, Date.now(), this.mutations);
    const json = encodeBatch(batch);
    this.flush.onFlush(json);
    this.mutations.length = 0;
    this.flushed = false;
  }

  /** Expose the registry for testing / backends. */
  getRegistry(): ElementRegistry {
    return this.registry;
  }

  /** Pending (unflushed) mutation count. */
  pendingCount(): number {
    return this.mutations.length;
  }
}

/**
 * AngNative's `RendererFactory2`. Angular calls `createRenderer` to obtain
 * a renderer instance per renderer type. We return a shared
 * `AngNativeRenderer` (hosted renderer is a singleton per app).
 */
@Injectable({ providedIn: 'root' })
export class AngNativeRendererFactory2 implements RendererFactory2 {
  private readonly renderer: AngNativeRenderer;

  private readonly componentRenderer: Renderer2;

  constructor(options: AngNativeRendererOptions = {}) {
    this.renderer = new AngNativeRenderer(options);
    // Angular destroys the component renderer when a row disappears. The
    // shared native tree belongs to the factory and must outlive each row.
    const bound = new Map<PropertyKey, Function>();
    this.componentRenderer = new Proxy(this.renderer, {
      get(target, key) {
        if (key === 'destroy') return () => {};
        const value = Reflect.get(target, key, target);
        if (typeof value !== 'function') return value;
        if (!bound.has(key)) bound.set(key, value.bind(target));
        return bound.get(key);
      },
    });
  }

  createRenderer(
    hostElement: any,
    type: RendererType2 | null,
  ): Renderer2 {
    if (type) {
      this.renderer.scope(hostElement, type.styles ?? []);
      return this.componentRenderer;
    }
    return this.renderer;
  }

  ngOnDestroy(): void { this.renderer.destroy(); }

  begin(): void {
    // No-op: native rendering batches per tick, not per element.
  }

  end(): void {
    // Flush any pending mutations at the end of the change detection tick.
    this.renderer.flushBatch();
  }

  /** The underlying renderer (useful for tests / backends). */
  getRenderer(): AngNativeRenderer {
    return this.renderer;
  }
}

/**
 * Bootstrap helper: create an AngNativeRendererFactory2 wired to a flush
 * handler that delivers batches to the Rust host (or fake backend).
 *
 * Example:
 *   const factory = bootstrapNativeAngular((batchJson) => {
 *     rustHost.dispatch(batchJson); // FFI → angnative-host-core
 *   });
 *   const renderer = factory.createRenderer(null, null);
 *
 * Pass the factory to Angular's `renderComponent` / `bootstrapApplication`
 * via a custom `RendererFactory2` provider.
 */
export function bootstrapNativeAngular(
  flushHandler: FlushHandler,
  options: AngNativeRendererOptions = {},
): AngNativeRendererFactory2 {
  return new AngNativeRendererFactory2({
    ...options,
    flush: flushHandler,
  });
}
