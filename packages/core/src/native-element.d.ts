/**
 * native-element.ts — Native element model (mirrors Rust `ViewNode` in
 * `crates/angnative-core/src/node.rs`).
 *
 * Every native node carries a unique 64-bit integer id (`node_id`), the
 * element tag, its Rust `NodeType`, parent/child links, properties, styles
 * and optional text content. This is the TS shadow tree that Angular's
 * custom renderer maintains before flushing mutations to the Rust host.
 */
import type { StyleMap } from '@angnative/contract/style';
/** Unique 64-bit identifier for every native view node. */
export type NodeId = number;
/** Mirrors Rust `NodeType` (crates/angnative-core/src/node.rs). */
export type NativeNodeType = 'View' | 'Text' | 'Button' | 'Image' | 'ScrollView' | 'TextInput'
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
export declare class NativeElement {
    readonly id: NodeId;
    readonly tag: string;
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
    textContent: string | null;
    /** Numeric animation host id set by the renderer that created this node. */
    animationHostId: number;
    constructor(id: NodeId, tag: string, nodeType: NativeNodeType);
    /** Apply a default style map (from the element contract). */
    applyDefaults(defaults: StyleMap): void;
    setStyle(key: string, value: string): void;
    /**
     * Web Animations API entry point used by Angular's `WebAnimationsDriver`.
     * The implementation is a flat global hook keyed by numeric ids; storing a
     * renderer closure here would create a QuickJS object cycle.
     */
    animate(keyframes: unknown, options?: unknown): unknown;
    removeStyle(key: string): void;
    setProperty(key: string, value: unknown): void;
    removeProperty(key: string): void;
    addChild(childId: NodeId): void;
    removeChildId(childId: NodeId): void;
    setTextContent(text: string): void;
}
/**
 * Registry of all live native elements, keyed by node id. Provides the
 * element-factory SPI used by the renderer (create / lookup / remove).
 */
export declare class ElementRegistry {
    private readonly elements;
    private nextId;
    /** Allocate the next unique node id. */
    allocateId(): NodeId;
    /** Register a newly created element. */
    register(element: NativeElement): void;
    /** Register an element with an explicit id (used by the fake backend / Rust host mirror). */
    registerWithId(element: NativeElement): void;
    /** Look up an element by id. Throws if missing (loud failure). */
    get(id: NodeId): NativeElement;
    has(id: NodeId): boolean;
    /** Remove an element and detach it from its parent's child list. */
    remove(id: NodeId): void;
    /** All live elements. */
    get all(): IterableIterator<NativeElement>;
    size(): number;
}
//# sourceMappingURL=native-element.d.ts.map