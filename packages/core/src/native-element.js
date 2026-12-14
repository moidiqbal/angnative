/**
 * native-element.ts — Native element model (mirrors Rust `ViewNode` in
 * `crates/angnative-core/src/node.rs`).
 *
 * Every native node carries a unique 64-bit integer id (`node_id`), the
 * element tag, its Rust `NodeType`, parent/child links, properties, styles
 * and optional text content. This is the TS shadow tree that Angular's
 * custom renderer maintains before flushing mutations to the Rust host.
 */
/**
 * Represents an active native node in the shadow tree.
 */
export class NativeElement {
    constructor(id, tag, nodeType) {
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
        this.textContent = null;
    }
    /** Apply a default style map (from the element contract). */
    applyDefaults(defaults) {
        for (const [key, value] of Object.entries(defaults)) {
            if (!this.styles.has(key)) {
                this.styles.set(key, value);
                this.style[key] = value;
            }
        }
    }
    setStyle(key, value) {
        this.styles.set(key, value);
        this.style[key] = value;
    }
    /**
     * Web Animations API entry point used by Angular's `WebAnimationsDriver`.
     * The implementation is a flat global hook keyed by numeric ids; storing a
     * renderer closure here would create a QuickJS object cycle.
     */
    animate(keyframes, options) {
        const globals = globalThis;
        const hook = globals['__angnativeAnimateElement'];
        if (typeof hook !== 'function')
            return null;
        return hook(this.animationHostId, this.id, keyframes, options);
    }
    removeStyle(key) {
        this.styles.delete(key);
        delete this.style[key];
    }
    setProperty(key, value) {
        this.properties.set(key, value);
    }
    removeProperty(key) {
        this.properties.delete(key);
    }
    addChild(childId) {
        if (!this.children.includes(childId)) {
            this.children.push(childId);
        }
    }
    removeChildId(childId) {
        const idx = this.children.indexOf(childId);
        if (idx >= 0) {
            this.children.splice(idx, 1);
        }
    }
    setTextContent(text) {
        this.textContent = text;
    }
}
/**
 * Registry of all live native elements, keyed by node id. Provides the
 * element-factory SPI used by the renderer (create / lookup / remove).
 */
export class ElementRegistry {
    constructor() {
        this.elements = new Map();
        this.nextId = 1;
    }
    /** Allocate the next unique node id. */
    allocateId() {
        return this.nextId++;
    }
    /** Register a newly created element. */
    register(element) {
        if (this.elements.has(element.id)) {
            throw new Error(`Element with id ${element.id} already registered`);
        }
        this.elements.set(element.id, element);
    }
    /** Register an element with an explicit id (used by the fake backend / Rust host mirror). */
    registerWithId(element) {
        if (this.elements.has(element.id)) {
            throw new Error(`Element with id ${element.id} already registered`);
        }
        this.elements.set(element.id, element);
        if (element.id >= this.nextId) {
            this.nextId = element.id + 1;
        }
    }
    /** Look up an element by id. Throws if missing (loud failure). */
    get(id) {
        const element = this.elements.get(id);
        if (!element) {
            throw new Error(`No native element with id ${id}`);
        }
        return element;
    }
    has(id) {
        return this.elements.has(id);
    }
    /** Remove an element and detach it from its parent's child list. */
    remove(id) {
        const element = this.elements.get(id);
        if (!element)
            return;
        if (element.parentId !== null) {
            const parent = this.elements.get(element.parentId);
            if (parent)
                parent.removeChildId(id);
        }
        this.elements.delete(id);
    }
    /** All live elements. */
    get all() {
        return this.elements.values();
    }
    size() {
        return this.elements.size;
    }
}
//# sourceMappingURL=native-element.js.map