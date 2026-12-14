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
import { InjectionToken, Renderer2, RendererFactory2, RendererStyleFlags2, type RendererType2 } from '@angular/core';
/** Angular no longer exports RenderDebugInfo in v22; keep the slot untyped. */
type RenderDebugInfo = unknown;
import type { ElementContract } from '@angnative/contract/elements';
/** Injection token for AngNative renderer factory. */
export declare const ANGNATIVE_RENDERER_FACTORY: InjectionToken<RendererFactory2>;
import { type NativeNodeType, ElementRegistry } from './native-element';
import { type AnimationHost } from './animation';
/** Hook the renderer uses to flush a command batch to the backend. */
export interface FlushHandler {
    /** Called once per change detection tick with the encoded JSON batch. */
    onFlush(batchJson: string): void;
}
/** Options for constructing the AngNative renderer. */
export interface AngNativeRendererOptions {
    /** Element contract registry (validates tags/styles). Defaults to the built-in set. */
    contracts?: Map<string, ElementContract>;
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
export declare function tagToNodeType(tag: string): NativeNodeType;
/**
 * Canonical element tag. Converts legacy HTML/Angular selector strings to
 * canonical `na-*` tags. Used by `selectRootElement` when Angular passes
 * component selectors during AOT bootstrap.
 */
export declare function canonicalElementTag(tag: string): string;
/**
 * AngNative's custom `Renderer2`. Translates Angular template operations
 * (including AOT-compiled `ɵɵ*` instructions) into native view mutations
 * and batches them for flush.
 */
export declare class AngNativeRenderer implements Renderer2, AnimationHost {
    private readonly options;
    readonly animationHostId: number;
    private readonly registry;
    private readonly flush;
    private readonly mutations;
    private readonly listeners;
    /** `${nodeId}:${eventName}` → listener ids, for native event dispatch. */
    private readonly listenerIndex;
    private nextListenerId;
    /** Synthetic root used when Angular passes a null host (e.g. router views). */
    private readonly rootElement;
    readonly data: {
        [key: string]: any;
    };
    destroyNode: ((node: any) => void) | null;
    private frameId;
    private flushed;
    constructor(options?: AngNativeRendererOptions);
    /**
     * AnimationHost implementation. Called through the flat global hook from
     * `NativeElement.animate`; the returned player writes styles back through
     * this renderer so every interpolated frame becomes a native mutation.
     */
    animateElement(nodeId: number, keyframes: unknown, options?: unknown): unknown;
    destroy(): void;
    createElement(name: string, namespace?: string | null, debugInfo?: RenderDebugInfo): any;
    /** Legacy AngNative overload: createElement(parent, tagName). */
    createElement(parent: any, name: string): any;
    createComment(value: string, debugInfo?: RenderDebugInfo): any;
    createText(value: string, debugInfo?: RenderDebugInfo): any;
    appendChild(parent: any, newChild: any): void;
    insertBefore(parent: any, newChild: any, refChild: any): void;
    removeChild(parent: any, oldChild: any): void;
    selectRootElement(selectorOrNode: string | any, preserveContent?: boolean): any;
    parentNode(node: any): any;
    nextSibling(node: any): any;
    setAttribute(el: any, name: string, value: string, namespace?: string): void;
    removeAttribute(el: any, name: string, namespace?: string): void;
    addClass(el: any, name: string): void;
    removeClass(el: any, name: string): void;
    setStyle(el: any, style: string, value: any, flags?: RendererStyleFlags2): void;
    removeStyle(el: any, style: string, flags?: RendererStyleFlags2): void;
    setProperty(el: any, name: string, value: any): void;
    setValue(node: any, value: string): void;
    listen(target: 'window' | 'document' | 'body' | any, eventName: string, callback: (event: any) => boolean | void, _options?: {
        capture?: boolean;
        once?: boolean;
        passive?: boolean;
    }): () => void;
    /** Dispatch a native event to a listener registered by Angular. */
    dispatchEvent(listenerId: number, event: any): boolean | void;
    /**
     * Route an event coming from a native view to every Angular listener
     * registered on that node for the given event name.
     */
    dispatchNativeEvent(nodeId: number, eventName: string, event: any): boolean;
    private destroyNativeNode;
    private asElement;
    private recordMutation;
    /**
     * Per-operation auto-flush is intentionally disabled: mutations must stay in
     * the batch until `RendererFactory2.end()` calls `flushBatch()`. Flushing on
     * every operation would split one change-detection tick into many batches
     * and break the protocol's frame semantics. Kept as a no-op hook so AOT
     * call sites don't need changes if a future host requires eager flushes.
     */
    private maybeFlush;
    /** Manually flush the current batch (call at end of change detection tick). */
    flushBatch(): void;
    /** Expose the registry for testing / backends. */
    getRegistry(): ElementRegistry;
    /** Pending (unflushed) mutation count. */
    pendingCount(): number;
}
/**
 * AngNative's `RendererFactory2`. Angular calls `createRenderer` to obtain
 * a renderer instance per renderer type. We return a shared
 * `AngNativeRenderer` (hosted renderer is a singleton per app).
 */
export declare class AngNativeRendererFactory2 implements RendererFactory2 {
    private readonly renderer;
    constructor(options?: AngNativeRendererOptions);
    createRenderer(hostElement: any, _type: RendererType2 | null): Renderer2;
    begin(): void;
    end(): void;
    /** The underlying renderer (useful for tests / backends). */
    getRenderer(): AngNativeRenderer;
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
export declare function bootstrapNativeAngular(flushHandler: FlushHandler, options?: AngNativeRendererOptions): AngNativeRendererFactory2;
export {};
//# sourceMappingURL=renderer.d.ts.map