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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, InjectionToken, } from '@angular/core';
import { ELEMENT_TAGS, getContract, isKnownElement } from '@angnative/contract/elements';
/** Injection token for AngNative renderer factory. */
export const ANGNATIVE_RENDERER_FACTORY = new InjectionToken('ANGNATIVE_RENDERER_FACTORY', {
    providedIn: 'root',
    factory: () => new AngNativeRendererFactory2(),
});
import { getStyleProperty, parseStyleValue, } from '@angnative/contract/style';
import { createBatch, encodeBatch } from '@angnative/contract/protocol';
import { NativeElement, ElementRegistry, } from './native-element';
import { createNativeAnimationPlayer, registerAnimationHost, unregisterAnimationHost, } from './animation';
let nextAnimationHostId = 1;
/**
 * Tag → Rust NodeType mapping. Mirrors `NodeType::from_tag` in
 * `crates/angnative-core/src/node.rs`, canonicalized to the `na-*` prefix.
 *
 * Canonical list/switch/spinner/chart primitives are tagged custom nodes on
 * the wire (`Custom:na-list`, `Custom:na-switch`,
 * `Custom:na-activity-indicator`, `Custom:na-candlestick`) so native shells can
 * materialize them, unlike the untagged generic `Custom`.
 */
export function tagToNodeType(tag) {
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
export function canonicalElementTag(tag) {
    switch (tag.toLowerCase()) {
        case 'native-view':
        case 'view':
        case 'div':
            return ELEMENT_TAGS.view;
        case 'native-text':
        case 'text':
        case 'span':
        case 'p':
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
export class AngNativeRenderer {
    constructor(options = {}) {
        this.options = options;
        this.mutations = [];
        this.listeners = new Map();
        /** `${nodeId}:${eventName}` → listener ids, for native event dispatch. */
        this.listenerIndex = new Map();
        this.nextListenerId = 1;
        this.data = {};
        this.destroyNode = (node) => this.destroyNativeNode(node);
        this.frameId = 0;
        this.flushed = false;
        this.registry = new ElementRegistry();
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
        const g = globalThis;
        g.__angnativeDispatchListener = (listenerId, payloadJson) => {
            let event = payloadJson;
            try {
                event = JSON.parse(payloadJson);
            }
            catch {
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
    animateElement(nodeId, keyframes, options) {
        const element = this.registry.get(nodeId);
        if (!element)
            return null;
        return createNativeAnimationPlayer(nodeId, keyframes, options, (property, value) => this.setStyle(element, property, value));
    }
    /* ---------- lifecycle ---------- */
    destroy() {
        unregisterAnimationHost(this);
        this.mutations.length = 0;
        this.listeners.clear();
        this.listenerIndex.clear();
        this.frameId = 0;
        this.flushed = false;
    }
    createElement(nameOrParent, nameOrNamespace, _debugInfo) {
        // AOT calls createElement(tagName); legacy callers pass (parent, tagName).
        const parent = typeof nameOrParent === 'string' ? null : nameOrParent;
        const name = typeof nameOrParent === 'string' ? nameOrParent : nameOrNamespace;
        if (typeof name !== 'string') {
            throw new TypeError('createElement requires an element name');
        }
        const mappedTag = canonicalElementTag(name);
        // Unknown `na-*` tags are real mistakes — fail loudly (§5.3).
        if (!isKnownElement(mappedTag) && name.toLowerCase().startsWith('na-')) {
            throw new Error(`Unknown element "${name}". Use a canonical na-* tag (e.g. na-view, na-text).`);
        }
        // Angular creates host elements for custom component selectors (e.g.
        // `<demo-counter>`). Those are generic layout containers, not native
        // primitives — map them to `na-view` instead of failing bootstrap.
        const canonicalTag = isKnownElement(mappedTag) ? mappedTag : ELEMENT_TAGS.view;
        const contract = getContract(canonicalTag);
        const nodeType = tagToNodeType(canonicalTag);
        const id = this.registry.allocateId();
        const element = new NativeElement(id, canonicalTag, nodeType);
        element.animationHostId = this.animationHostId;
        element.applyDefaults(contract.defaultStyles);
        this.registry.register(element);
        this.recordMutation({ kind: 'CreateNode', id, nodeType });
        // Parent linkage (legacy overload and AOT parent-aware calls).
        if (parent && typeof parent === 'object' && 'id' in parent) {
            const parentId = parent.id;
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
    createComment(value, debugInfo) {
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
    createText(value, debugInfo) {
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
    appendChild(parent, newChild) {
        const parentEl = this.asElement(parent);
        const childEl = this.asElement(newChild);
        // Detach from previous parent if re-parenting.
        if (childEl.parentId !== null && childEl.parentId !== parentEl.id) {
            const oldParent = this.registry.get(childEl.parentId);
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
    insertBefore(parent, newChild, refChild) {
        const parentEl = this.asElement(parent);
        const childEl = this.asElement(newChild);
        const refEl = this.asElement(refChild);
        if (childEl.parentId !== null && childEl.parentId !== parentEl.id) {
            const oldParent = this.registry.get(childEl.parentId);
            oldParent.removeChildId(childEl.id);
            this.recordMutation({
                kind: 'RemoveChild',
                parentId: childEl.parentId,
                childId: childEl.id,
            });
        }
        childEl.parentId = parentEl.id;
        const idx = parentEl.children.indexOf(refEl.id);
        if (idx < 0) {
            parentEl.addChild(childEl.id);
        }
        else {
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
    removeChild(parent, oldChild) {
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
            parentEl = this.registry.get(childEl.parentId);
        }
        if (!parentEl)
            return;
        childEl.parentId = null;
        parentEl.removeChildId(childEl.id);
        this.recordMutation({
            kind: 'RemoveChild',
            parentId: parentEl.id,
            childId: childEl.id,
        });
        this.maybeFlush();
    }
    selectRootElement(selectorOrNode, preserveContent = false) {
        // No DOM in native mode. If a NativeElement is passed, use it as the root.
        if (selectorOrNode && typeof selectorOrNode === 'object' && 'id' in selectorOrNode) {
            return selectorOrNode;
        }
        // If a selector string is given (e.g. the component selector from AOT),
        // create a generic native root container for it.
        if (typeof selectorOrNode === 'string') {
            const id = this.registry.allocateId();
            const element = new NativeElement(id, selectorOrNode, 'Custom');
            this.registry.register(element);
            this.recordMutation({ kind: 'CreateNode', id, nodeType: 'Custom' });
            this.maybeFlush();
            return element;
        }
        return selectorOrNode;
    }
    parentNode(node) {
        const el = this.asElement(node);
        if (el.parentId === null)
            return null;
        return this.registry.get(el.parentId);
    }
    nextSibling(node) {
        const el = this.asElement(node);
        if (el.parentId === null)
            return null;
        const parent = this.registry.get(el.parentId);
        const idx = parent.children.indexOf(el.id);
        if (idx < 0 || idx === parent.children.length - 1)
            return null;
        const nextId = parent.children[idx + 1];
        return nextId === undefined ? null : this.registry.get(nextId);
    }
    /* ---------- attributes / classes / styles ---------- */
    setAttribute(el, name, value, namespace) {
        const element = this.asElement(el);
        element.setProperty(`attr:${name}`, value);
        this.recordMutation({
            kind: 'SetProperty',
            id: element.id,
            key: `attr:${name}`,
            value,
        });
        this.maybeFlush();
    }
    removeAttribute(el, name, namespace) {
        const element = this.asElement(el);
        element.removeProperty(`attr:${name}`);
        this.recordMutation({
            kind: 'SetProperty',
            id: element.id,
            key: `attr:${name}`,
            value: null,
        });
        this.maybeFlush();
    }
    addClass(el, name) {
        const element = this.asElement(el);
        const current = element.properties.get('class') ?? '';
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
    removeClass(el, name) {
        const element = this.asElement(el);
        const current = element.properties.get('class') ?? '';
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
    setStyle(el, style, value, flags) {
        const element = this.asElement(el);
        // Validate + canonicalize against the style table (§5.3: unknown → throw).
        const canonical = parseStyleValue(style, String(value ?? ''));
        // Angular AOT emits kebab keys (`flex-direction`); the native style table
        // and Rust layout host use camelCase. Emit the canonical key everywhere.
        const key = getStyleProperty(style)?.name ?? style;
        element.setStyle(key, canonical);
        this.recordMutation({
            kind: 'SetStyle',
            id: element.id,
            key,
            value: canonical,
        });
        this.maybeFlush();
    }
    removeStyle(el, style, flags) {
        const element = this.asElement(el);
        const key = getStyleProperty(style)?.name ?? style;
        element.removeStyle(key);
        this.recordMutation({
            kind: 'SetStyle',
            id: element.id,
            key,
            value: '',
        });
        this.maybeFlush();
    }
    /* ---------- properties / text ---------- */
    setProperty(el, name, value) {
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
    setValue(node, value) {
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
    listen(target, eventName, callback, _options) {
        let element = null;
        if (target === 'window' || target === 'document' || target === 'body') {
            // Global listeners are recorded against a synthetic root (id 0).
            element = null;
        }
        else {
            element = this.asElement(target);
        }
        const listenerId = this.nextListenerId++;
        this.listeners.set(listenerId, callback);
        const nodeKey = `${element ? element.id : 0}:${eventName}`;
        let indexed = this.listenerIndex.get(nodeKey);
        if (!indexed) {
            indexed = new Set();
            this.listenerIndex.set(nodeKey, indexed);
        }
        indexed.add(listenerId);
        // Register with the native runtime's single event registry (QuickJS only;
        // the global is absent in Node tests). Rust dispatch_event then calls
        // na_onEvent -> __angnativeDispatchListener -> this.dispatchEvent.
        const nativeAdd = globalThis.na_addEventListener;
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
    dispatchEvent(listenerId, event) {
        return this.listeners.get(listenerId)?.(event);
    }
    /**
     * Route an event coming from a native view to every Angular listener
     * registered on that node for the given event name.
     */
    dispatchNativeEvent(nodeId, eventName, event) {
        const ids = this.listenerIndex.get(`${nodeId}:${eventName}`);
        if (!ids || ids.size === 0)
            return false;
        for (const id of ids) {
            this.dispatchEvent(id, event);
        }
        return true;
    }
    destroyNativeNode(node) {
        if (!(node instanceof NativeElement) || !this.registry.has(node.id))
            return;
        if (node.parentId !== null && this.registry.has(node.parentId)) {
            const parent = this.registry.get(node.parentId);
            parent.removeChildId(node.id);
            this.recordMutation({ kind: 'RemoveChild', parentId: parent.id, childId: node.id });
            this.maybeFlush();
        }
        this.registry.remove(node.id);
        this.recordMutation({ kind: 'RemoveNode', id: node.id });
        this.maybeFlush();
    }
    /* ---------- internals ---------- */
    asElement(node) {
        if (node === null || node === undefined)
            return this.rootElement;
        if (node instanceof NativeElement)
            return node;
        if (node && typeof node === 'object' && 'id' in node) {
            return this.registry.get(node.id);
        }
        throw new Error(`Not a native element: ${JSON.stringify(node)}`);
    }
    recordMutation(mutation) {
        this.mutations.push(mutation);
    }
    /**
     * Per-operation auto-flush is intentionally disabled: mutations must stay in
     * the batch until `RendererFactory2.end()` calls `flushBatch()`. Flushing on
     * every operation would split one change-detection tick into many batches
     * and break the protocol's frame semantics. Kept as a no-op hook so AOT
     * call sites don't need changes if a future host requires eager flushes.
     */
    maybeFlush() {
        // no-op — see comment above
    }
    /** Manually flush the current batch (call at end of change detection tick). */
    flushBatch() {
        if (this.mutations.length === 0 || !this.flush)
            return;
        const batch = createBatch(this.frameId++, Date.now(), this.mutations);
        const json = encodeBatch(batch);
        this.flush.onFlush(json);
        this.mutations.length = 0;
        this.flushed = false;
    }
    /** Expose the registry for testing / backends. */
    getRegistry() {
        return this.registry;
    }
    /** Pending (unflushed) mutation count. */
    pendingCount() {
        return this.mutations.length;
    }
}
/**
 * AngNative's `RendererFactory2`. Angular calls `createRenderer` to obtain
 * a renderer instance per renderer type. We return a shared
 * `AngNativeRenderer` (hosted renderer is a singleton per app).
 */
let AngNativeRendererFactory2 = class AngNativeRendererFactory2 {
    constructor(options = {}) {
        this.renderer = new AngNativeRenderer(options);
    }
    createRenderer(hostElement, _type) {
        return this.renderer;
    }
    begin() {
        // No-op: native rendering batches per tick, not per element.
    }
    end() {
        // Flush any pending mutations at the end of the change detection tick.
        this.renderer.flushBatch();
    }
    /** The underlying renderer (useful for tests / backends). */
    getRenderer() {
        return this.renderer;
    }
};
AngNativeRendererFactory2 = __decorate([
    Injectable({ providedIn: 'root' })
], AngNativeRendererFactory2);
export { AngNativeRendererFactory2 };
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
export function bootstrapNativeAngular(flushHandler, options = {}) {
    return new AngNativeRendererFactory2({
        ...options,
        flush: flushHandler,
    });
}
//# sourceMappingURL=renderer.js.map