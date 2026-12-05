/**
 * dom-shim.ts — Minimal DOM API shim for QuickJS.
 *
 * Provides just enough `document`/`window`/`Element`/`Node`/`HTMLElement` APIs
 * so Angular's DOM-dependent code paths (Renderer2, DomRenderer, platform-browser)
 * don't crash when running in the embedded QuickJS runtime.
 *
 * All operations delegate to the AngNative native API (`na.*` functions) which
 * translate to CommandBatch mutations sent to the Rust host.
 *
 * This is NOT a full DOM implementation — only the subset Angular actually uses
 * at runtime (AOT-compiled code uses ɵɵ* instructions that bypass most DOM APIs).
 */
/** Unique ID generator for native nodes */
let nextNodeId = 1;
function allocateNodeId() {
    return nextNodeId++;
}
/** WeakMap to store native node ID on JS wrapper objects */
const nodeIdMap = new WeakMap();
function getNodeId(obj) {
    return nodeIdMap.get(obj);
}
function setNodeId(obj, id) {
    nodeIdMap.set(obj, id);
}
/** Event listener registry: nodeId -> eventName -> Set<listenerFn> */
const eventListeners = new Map();
function addEventListener(nodeId, eventName, listener) {
    const listenerId = allocateNodeId();
    let nodeMap = eventListeners.get(nodeId);
    if (!nodeMap) {
        nodeMap = new Map();
        eventListeners.set(nodeId, nodeMap);
    }
    let set = nodeMap.get(eventName);
    if (!set) {
        set = new Set();
        nodeMap.set(eventName, set);
    }
    set.add(listener);
    na_addEventListener(nodeId, eventName, listenerId);
    return listenerId;
}
function removeEventListener(nodeId, eventName, listener) {
    const nodeMap = eventListeners.get(nodeId);
    if (!nodeMap)
        return false;
    const set = nodeMap.get(eventName);
    if (!set || !set.has(listener))
        return false;
    set.delete(listener);
    if (set.size === 0) {
        nodeMap.delete(eventName);
    }
    if (nodeMap.size === 0) {
        eventListeners.delete(nodeId);
    }
    // Note: na_removeEventListener requires listenerId which we don't track here
    // In practice, the native side handles cleanup when the Angular listener is removed
    return true;
}
function dispatchEvent(nodeId, eventName, event) {
    const nodeMap = eventListeners.get(nodeId);
    if (!nodeMap)
        return false;
    const set = nodeMap.get(eventName);
    if (!set || set.size === 0)
        return false;
    for (const listener of set) {
        try {
            listener(event);
        }
        catch (e) {
            console.error(`Error in event listener for ${eventName}:`, e);
        }
    }
    return true;
}
/**
 * Base Node class — mirrors DOM Node interface minimally
 */
class Node {
    constructor(nodeType, nodeName) {
        this.parentNode = null;
        this.childNodes = [];
        this.firstChild = null;
        this.lastChild = null;
        this.nextSibling = null;
        this.previousSibling = null;
        this.ownerDocument = null;
        this.nodeType = nodeType;
        this.nodeName = nodeName;
        const id = allocateNodeId();
        setNodeId(this, id);
    }
    appendChild(child) {
        const parentId = getNodeId(this);
        const childId = getNodeId(child);
        if (parentId === undefined || childId === undefined) {
            throw new Error('Node not attached to native tree');
        }
        // Remove from previous parent
        if (child.parentNode) {
            const idx = child.parentNode.childNodes.indexOf(child);
            if (idx >= 0)
                child.parentNode.childNodes.splice(idx, 1);
            child.parentNode = null;
        }
        // Update sibling links
        if (this.lastChild) {
            this.lastChild.nextSibling = child;
            child.previousSibling = this.lastChild;
        }
        else {
            this.firstChild = child;
            child.previousSibling = null;
        }
        this.lastChild = child;
        child.nextSibling = null;
        child.parentNode = this;
        this.childNodes.push(child);
        na_appendChild(parentId, childId);
        return child;
    }
    insertBefore(newNode, refNode) {
        if (!refNode) {
            return this.appendChild(newNode);
        }
        const parentId = getNodeId(this);
        const childId = getNodeId(newNode);
        if (parentId === undefined || childId === undefined) {
            throw new Error('Node not attached to native tree');
        }
        const idx = this.childNodes.indexOf(refNode);
        if (idx < 0)
            throw new Error('Reference node not a child');
        // Remove from previous parent
        if (newNode.parentNode) {
            const oldIdx = newNode.parentNode.childNodes.indexOf(newNode);
            if (oldIdx >= 0)
                newNode.parentNode.childNodes.splice(oldIdx, 1);
            newNode.parentNode = null;
        }
        // Update sibling links
        newNode.previousSibling = refNode.previousSibling;
        newNode.nextSibling = refNode;
        refNode.previousSibling = newNode;
        if (newNode.previousSibling) {
            newNode.previousSibling.nextSibling = newNode;
        }
        else {
            this.firstChild = newNode;
        }
        newNode.parentNode = this;
        this.childNodes.splice(idx, 0, newNode);
        // Native insertBefore not directly exposed; use appendChild + reorder logic
        // For simplicity, we append and let the native tree handle order via index
        na_appendChild(parentId, childId);
        return newNode;
    }
    removeChild(child) {
        const parentId = getNodeId(this);
        const childId = getNodeId(child);
        if (parentId === undefined || childId === undefined) {
            throw new Error('Node not attached to native tree');
        }
        const idx = this.childNodes.indexOf(child);
        if (idx < 0)
            throw new Error('Child not found');
        this.childNodes.splice(idx, 1);
        if (child.previousSibling) {
            child.previousSibling.nextSibling = child.nextSibling;
        }
        else {
            this.firstChild = child.nextSibling;
        }
        if (child.nextSibling) {
            child.nextSibling.previousSibling = child.previousSibling;
        }
        else {
            this.lastChild = child.previousSibling;
        }
        child.parentNode = null;
        child.nextSibling = null;
        child.previousSibling = null;
        // Native removal would need a separate API; for now mark as detached
        return child;
    }
    replaceChild(newChild, oldChild) {
        this.insertBefore(newChild, oldChild);
        this.removeChild(oldChild);
        return oldChild;
    }
    cloneNode(deep = false) {
        const clone = new Node(this.nodeType, this.nodeName);
        if (deep) {
            for (const child of this.childNodes) {
                clone.appendChild(child.cloneNode(true));
            }
        }
        return clone;
    }
    contains(other) {
        if (!other)
            return false;
        let current = other;
        while (current) {
            if (current === this)
                return true;
            current = current.parentNode;
        }
        return false;
    }
    getRootNode() {
        let current = this;
        while (current.parentNode) {
            current = current.parentNode;
        }
        return current;
    }
}
/**
 * Element class — mirrors DOM Element interface
 */
class Element extends Node {
    constructor(tagName) {
        super(Node.ELEMENT_NODE, tagName.toUpperCase());
        this.attributes = new Map();
        this.id = '';
        this.className = '';
        this.tagName = tagName.toUpperCase();
        this.style = new CSSStyleDeclaration(this);
        this.classList = new DOMTokenList(this);
    }
    getAttribute(name) {
        return this.attributes.get(name.toLowerCase()) ?? null;
    }
    setAttribute(name, value) {
        const lowerName = name.toLowerCase();
        this.attributes.set(lowerName, value);
        const nodeId = getNodeId(this);
        if (nodeId !== undefined) {
            na_setProperty(nodeId, `attr:${lowerName}`, value);
        }
    }
    removeAttribute(name) {
        const lowerName = name.toLowerCase();
        this.attributes.delete(lowerName);
        const nodeId = getNodeId(this);
        if (nodeId !== undefined) {
            na_setProperty(nodeId, `attr:${lowerName}`, null);
        }
    }
    hasAttribute(name) {
        return this.attributes.has(name.toLowerCase());
    }
    getAttributeNames() {
        return Array.from(this.attributes.keys());
    }
    setAttributeNS(namespace, qualifiedName, value) {
        this.setAttribute(qualifiedName, value);
    }
    getAttributeNS(namespace, localName) {
        return this.getAttribute(localName);
    }
    removeAttributeNS(namespace, localName) {
        this.removeAttribute(localName);
    }
    // Element-specific
    focus() {
        // No-op in native
    }
    blur() {
        // No-op in native
    }
    click() {
        const event = { type: 'click', target: this, currentTarget: this };
        const nodeId = getNodeId(this);
        if (nodeId !== undefined) {
            dispatchEvent(nodeId, 'click', event);
        }
    }
}
/**
 * HTMLElement — adds common HTML element properties
 */
class HTMLElement extends Element {
    constructor(tagName) {
        super(tagName);
        this.innerHTML = '';
        this.outerHTML = '';
        this.textContent = '';
        this.dataset = {};
        this.hidden = false;
        this.title = '';
        this.lang = '';
        this.dir = '';
        this.accessKey = '';
        this.draggable = false;
        this.spellcheck = true;
        this.translate = true;
        this._textContent = '';
    }
    set textContent(value) {
        this._textContent = value;
        this.childNodes = [];
        this.firstChild = null;
        this.lastChild = null;
        const nodeId = getNodeId(this);
        if (nodeId !== undefined) {
            na_setTextContent(nodeId, value);
        }
    }
    get textContent() {
        return this._textContent ?? '';
    }
    set innerHTML(html) {
        this.innerHTML = html;
        // In real DOM this would parse HTML; we just set textContent for simplicity
        this.textContent = html.replace(/<[^>]*>/g, '');
    }
    get outerHTML() {
        const attrs = Array.from(this.attributes.entries())
            .map(([k, v]) => `${k}="${v}"`)
            .join(' ');
        return `<${this.tagName.toLowerCase()}${attrs ? ' ' + attrs : ''}>${this.innerHTML}</${this.tagName.toLowerCase()}>`;
    }
}
/**
 * Text node
 */
class Text extends Node {
    constructor(data) {
        super(Node.TEXT_NODE, '#text');
        this.data = '';
        this.wholeText = '';
        this.data = data;
        this.wholeText = data;
        const nodeId = getNodeId(this);
        if (nodeId !== undefined) {
            na_setTextContent(nodeId, data);
        }
    }
    set textContent(value) {
        this.data = value;
        this.wholeText = value;
        const nodeId = getNodeId(this);
        if (nodeId !== undefined) {
            na_setTextContent(nodeId, value);
        }
    }
    get textContent() {
        return this.data;
    }
}
/**
 * Comment node
 */
class Comment extends Node {
    constructor(data) {
        super(Node.COMMENT_NODE, '#comment');
        this.data = '';
        this.data = data;
    }
}
/**
 * DocumentFragment
 */
class DocumentFragment extends Node {
    constructor() {
        super(Node.DOCUMENT_FRAGMENT_NODE, '#document-fragment');
    }
}
/**
 * CSSStyleDeclaration — minimal style object
 */
class CSSStyleDeclaration {
    constructor(element) {
        this.styles = new Map();
        this.element = element;
    }
    setProperty(property, value, priority) {
        this.styles.set(property, value);
        const nodeId = getNodeId(this.element);
        if (nodeId !== undefined) {
            na_setStyle(nodeId, property, value);
        }
    }
    getPropertyValue(property) {
        return this.styles.get(property) ?? '';
    }
    removeProperty(property) {
        const value = this.styles.get(property) ?? '';
        this.styles.delete(property);
        const nodeId = getNodeId(this.element);
        if (nodeId !== undefined) {
            na_setStyle(nodeId, property, '');
        }
        return value;
    }
    getPropertyPriority(property) {
        return ''; // Not tracking priority
    }
    item(index) {
        return Array.from(this.styles.keys())[index] ?? '';
    }
    get length() {
        return this.styles.size;
    }
    get cssText() {
        return Array.from(this.styles.entries())
            .map(([k, v]) => `${k}: ${v}`)
            .join('; ');
    }
    set cssText(text) {
        this.styles.clear();
        for (const decl of text.split(';')) {
            const [prop, val] = decl.split(':').map(s => s.trim());
            if (prop && val) {
                this.setProperty(prop, val);
            }
        }
    }
    // Proxy for camelCase access
    getProperty(prop) {
        return this.getPropertyValue(prop);
    }
}
/**
 * DOMTokenList for classList
 */
class DOMTokenList {
    constructor(element) {
        this.tokens = new Set();
        this.element = element;
        const className = element.getAttribute('class') ?? '';
        for (const token of className.split(/\s+/)) {
            if (token)
                this.tokens.add(token);
        }
    }
    add(...tokens) {
        for (const token of tokens)
            this.tokens.add(token);
        this.sync();
    }
    remove(...tokens) {
        for (const token of tokens)
            this.tokens.delete(token);
        this.sync();
    }
    toggle(token, force) {
        if (force === true) {
            this.add(token);
            return true;
        }
        if (force === false) {
            this.remove(token);
            return false;
        }
        if (this.tokens.has(token)) {
            this.remove(token);
            return false;
        }
        else {
            this.add(token);
            return true;
        }
    }
    contains(token) {
        return this.tokens.has(token);
    }
    replace(oldToken, newToken) {
        if (!this.tokens.has(oldToken))
            return false;
        this.tokens.delete(oldToken);
        this.tokens.add(newToken);
        this.sync();
        return true;
    }
    item(index) {
        return Array.from(this.tokens)[index] ?? null;
    }
    get length() {
        return this.tokens.size;
    }
    toString() {
        return Array.from(this.tokens).join(' ');
    }
    sync() {
        this.element.setAttribute('class', this.toString());
    }
    [Symbol.iterator]() {
        return this.tokens[Symbol.iterator]();
    }
}
/**
 * DOMStringMap for dataset
 */
class DOMStringMap {
    constructor() {
        this.data = new Map();
    }
}
/**
 * Event class
 */
class Event {
    constructor(type, options) {
        this.target = null;
        this.currentTarget = null;
        this.bubbles = false;
        this.cancelable = false;
        this.defaultPrevented = false;
        this.timeStamp = Date.now();
        this.isTrusted = false;
        this.type = type;
        this.bubbles = options?.bubbles ?? false;
        this.cancelable = options?.cancelable ?? false;
    }
    preventDefault() {
        this.defaultPrevented = true;
    }
    stopPropagation() {
        // No-op
    }
    stopImmediatePropagation() {
        // No-op
    }
}
/**
 * CustomEvent
 */
class CustomEvent extends Event {
    constructor(type, options) {
        super(type, options);
        this.detail = options?.detail;
    }
}
/**
 * EventTarget base
 */
class EventTarget {
    constructor() {
        this.listeners = new Map();
    }
    addEventListener(type, listener, options) {
        let set = this.listeners.get(type);
        if (!set) {
            set = new Set();
            this.listeners.set(type, set);
        }
        set.add(listener);
        // Also register with native if this is a native element
        if (this instanceof Element) {
            const nodeId = getNodeId(this);
            if (nodeId !== undefined) {
                // Wrap listener for native dispatch
                const nativeListener = (event) => {
                    if (typeof listener === 'function') {
                        listener(event);
                    }
                    else if (listener && typeof listener.handleEvent === 'function') {
                        listener.handleEvent(event);
                    }
                };
                addEventListener(nodeId, type, nativeListener);
            }
        }
    }
    removeEventListener(type, listener, options) {
        const set = this.listeners.get(type);
        if (set)
            set.delete(listener);
    }
    dispatchEvent(event) {
        event.target = this;
        event.currentTarget = this;
        const set = this.listeners.get(event.type);
        if (!set)
            return true;
        let prevented = false;
        for (const listener of set) {
            if (typeof listener === 'function') {
                listener(event);
            }
            else if (listener && typeof listener.handleEvent === 'function') {
                listener.handleEvent(event);
            }
            if (event.defaultPrevented)
                prevented = true;
        }
        return !prevented;
    }
}
/**
 * Document class — the main entry point
 */
class Document extends Node {
    constructor() {
        super(Node.DOCUMENT_NODE, '#document');
        this.doctype = null;
        this.documentElement = null;
        this.head = null;
        this.body = null;
        this.referrer = '';
        this.cookie = '';
        this.title = '';
        this.charset = 'UTF-8';
        this.compatMode = 'CSS1Compat';
        this.characterSet = 'UTF-8';
        this.contentType = 'text/html';
        this.URL = 'https://angnative.local/';
        this.documentURI = 'https://angnative.local/';
        this.origin = 'https://angnative.local';
        this.baseURI = 'https://angnative.local/';
        this.readyState = 'complete';
        this.ownerDocument = this;
        this.location = new Location(this);
    }
    createElement(tagName, options) {
        const tag = tagName.toLowerCase();
        const element = new HTMLElement(tag);
        element.ownerDocument = this;
        const nodeId = na_createElement(tag);
        setNodeId(element, nodeId);
        return element;
    }
    createElementNS(namespaceURI, qualifiedName) {
        return this.createElement(qualifiedName);
    }
    createTextNode(data) {
        const text = new Text(data);
        text.ownerDocument = this;
        return text;
    }
    createComment(data) {
        const comment = new Comment(data);
        comment.ownerDocument = this;
        return comment;
    }
    createDocumentFragment() {
        const fragment = new DocumentFragment();
        fragment.ownerDocument = this;
        return fragment;
    }
    createEvent(type) {
        return new Event(type);
    }
    createCustomEvent(type, options) {
        return new CustomEvent(type, { detail: options?.detail });
    }
    getElementById(id) {
        // Not implemented — would need a global registry
        return null;
    }
    getElementsByTagName(tagName) {
        return new HTMLCollection([]);
    }
    getElementsByClassName(className) {
        return new HTMLCollection([]);
    }
    querySelector(selector) {
        return null; // Not implemented
    }
    querySelectorAll(selector) {
        return new NodeList([]);
    }
    write(text) {
        // No-op
    }
    writeln(text) {
        // No-op
    }
    open() {
        return this;
    }
    close() {
        // No-op
    }
    adoptNode(node) {
        node.ownerDocument = this;
        return node;
    }
    importNode(node, deep) {
        return node.cloneNode(deep);
    }
}
/**
 * Window class — global scope
 */
class Window extends EventTarget {
    constructor() {
        super();
        this.opener = null;
        this.name = '';
        this.closed = false;
        this.length = 0;
        this.devicePixelRatio = 1;
        this.innerWidth = 390;
        this.innerHeight = 844;
        this.outerWidth = 390;
        this.outerHeight = 844;
        this.scrollX = 0;
        this.scrollY = 0;
        this.pageXOffset = 0;
        this.pageYOffset = 0;
        this.document = new Document();
        this.window = this;
        this.self = this;
        this.top = this;
        this.parent = this;
        this.frames = this;
        this.customElements = new CustomElementRegistry();
        this.localStorage = new Storage();
        this.sessionStorage = new Storage();
        this.console = new Console();
        this.navigator = new Navigator();
        this.screen = new Screen();
        this.history = new History();
        this.location = new Location(this.document);
        this.performance = new Performance();
        // Timer shims using native timer capability
        let timerId = 1;
        const timers = new Map();
        this.setTimeout = ((handler, timeout = 0, ...args) => {
            const id = timerId++;
            timers.set(id, { callback: handler, args, repeat: false });
            // In real implementation, use na_setTimer native capability
            setTimeout(() => {
                const timer = timers.get(id);
                if (timer) {
                    if (typeof timer.callback === 'function')
                        timer.callback(...timer.args);
                    else
                        eval(String(timer.callback));
                    if (!timer.repeat)
                        timers.delete(id);
                }
            }, timeout);
            return id;
        });
        this.clearTimeout = ((handle) => {
            timers.delete(handle);
        });
        this.setInterval = ((handler, timeout = 0, ...args) => {
            const id = timerId++;
            timers.set(id, { callback: handler, args, repeat: true });
            setInterval(() => {
                const timer = timers.get(id);
                if (timer) {
                    if (typeof timer.callback === 'function')
                        timer.callback(...timer.args);
                    else
                        eval(String(timer.callback));
                }
            }, timeout);
            return id;
        });
        this.clearInterval = ((handle) => {
            timers.delete(handle);
        });
        this.requestAnimationFrame = ((callback) => {
            return setTimeout(callback, 16);
        });
        this.cancelAnimationFrame = ((handle) => {
            clearTimeout(handle);
        });
        this.queueMicrotask = ((callback) => {
            Promise.resolve().then(callback);
        });
        this.btoa = (data) => Buffer.from(data, 'binary').toString('base64');
        this.atob = (data) => Buffer.from(data, 'base64').toString('binary');
        // Mock fetch - in real implementation use na_fetch native capability
        this.fetch = async (input, init) => {
            const url = typeof input === 'string' ? input : input instanceof Request ? input.url : input.toString();
            return new Response('Mock response for ' + url, { status: 200 });
        };
        // Bind globals
        this.ArrayBuffer = ArrayBuffer;
        this.DataView = DataView;
        this.Int8Array = Int8Array;
        this.Uint8Array = Uint8Array;
        this.Uint8ClampedArray = Uint8ClampedArray;
        this.Int16Array = Int16Array;
        this.Uint16Array = Uint16Array;
        this.Int32Array = Int32Array;
        this.Uint32Array = Uint32Array;
        this.Float32Array = Float32Array;
        this.Float64Array = Float64Array;
        this.Promise = Promise;
        this.Map = Map;
        this.Set = Set;
        this.WeakMap = WeakMap;
        this.WeakSet = WeakSet;
        this.Symbol = Symbol;
        this.JSON = JSON;
        this.Math = Math;
        this.Date = Date;
        this.RegExp = RegExp;
        this.Error = Error;
        this.TypeError = TypeError;
        this.ReferenceError = ReferenceError;
        this.RangeError = RangeError;
        this.SyntaxError = SyntaxError;
        this.URIError = URIError;
        this.eval = eval;
        this.parseInt = parseInt;
        this.parseFloat = parseFloat;
        this.isNaN = isNaN;
        this.isFinite = isFinite;
        this.decodeURI = decodeURI;
        this.decodeURIComponent = decodeURIComponent;
        this.encodeURI = encodeURI;
        this.encodeURIComponent = encodeURIComponent;
        this.Object = Object;
        this.Array = Array;
        this.String = String;
        this.Number = Number;
        this.Boolean = Boolean;
        this.Function = Function;
    }
    alert(message) {
        console.log('[alert]', message);
    }
    confirm(message) {
        console.log('[confirm]', message);
        return true;
    }
    prompt(message, defaultValue) {
        console.log('[prompt]', message, defaultValue);
        return defaultValue ?? null;
    }
    postMessage(message, targetOrigin, transfer) {
        // No-op
    }
    close() {
        this.closed = true;
    }
    focus() {
        // No-op
    }
    blur() {
        // No-op
    }
    scroll(x, y) {
        // No-op
    }
    scrollTo(x, y) {
        // No-op
    }
    scrollBy(x, y) {
        // No-op
    }
}
/**
 * Location
 */
class Location {
    constructor(document) {
        this.href = 'https://angnative.local/';
        this.origin = 'https://angnative.local';
        this.protocol = 'https:';
        this.host = 'angnative.local';
        this.hostname = 'angnative.local';
        this.port = '';
        this.pathname = '/';
        this.search = '';
        this.hash = '';
        this.document = document;
    }
    assign(url) {
        this.href = url;
        this.parse();
    }
    replace(url) {
        this.assign(url);
    }
    reload(forcedReload) {
        // No-op
    }
    toString() {
        return this.href;
    }
    parse() {
        try {
            const u = new URL(this.href);
            this.origin = u.origin;
            this.protocol = u.protocol;
            this.host = u.host;
            this.hostname = u.hostname;
            this.port = u.port;
            this.pathname = u.pathname;
            this.search = u.search;
            this.hash = u.hash;
        }
        catch {
            // Ignore parse errors
        }
    }
}
/**
 * Navigator
 */
class Navigator {
    constructor() {
        this.userAgent = 'AngNative/1.0 (QuickJS)';
        this.appName = 'AngNative';
        this.appVersion = '1.0';
        this.platform = 'AngNative';
        this.language = 'en-US';
        this.languages = ['en-US', 'en'];
        this.cookieEnabled = true;
        this.onLine = true;
        this.hardwareConcurrency = 4;
        this.deviceMemory = 4;
        this.maxTouchPoints = 5;
        this.connection = null;
        this.mediaCapabilities = new MediaCapabilities();
        this.storage = new StorageManager();
        this.permissions = new Permissions();
        this.serviceWorker = new ServiceWorkerContainer();
        this.clipboard = new Clipboard();
        this.credentials = new CredentialsContainer();
        this.locks = new LockManager();
        this.pdfViewerEnabled = false;
        this.wakeLock = new WakeLock();
    }
    javaEnabled() {
        return false;
    }
    sendBeacon(url, data) {
        return true;
    }
    vibrate(pattern) {
        return true;
    }
}
/**
 * Screen
 */
class Screen {
    constructor() {
        this.width = 390;
        this.height = 844;
        this.availWidth = 390;
        this.availHeight = 844;
        this.colorDepth = 24;
        this.pixelDepth = 24;
        this.orientation = new ScreenOrientation();
    }
}
/**
 * ScreenOrientation
 */
class ScreenOrientation {
    constructor() {
        this.type = 'portrait-primary';
        this.angle = 0;
    }
    lock(orientation) {
        return Promise.resolve();
    }
    unlock() { }
    addEventListener() { }
    removeEventListener() { }
    dispatchEvent() { return true; }
}
/**
 * History
 */
class History {
    constructor() {
        this.length = 1;
        this.scrollRestoration = 'auto';
        this.state = null;
    }
    back() { }
    forward() { }
    go(delta) { }
    pushState(data, unused, url) { }
    replaceState(data, unused, url) { }
}
/**
 * Performance
 */
class Performance {
    constructor() {
        this.timeOrigin = Date.now();
        this.navigation = new PerformanceNavigation();
        this.timing = new PerformanceTiming();
        this.memory = null;
    }
    now() {
        return Date.now() - this.timeOrigin;
    }
    mark(name) { }
    measure(name, startMark, endMark) { }
    getEntries() { return []; }
    getEntriesByType(type) { return []; }
    getEntriesByName(name, type) { return []; }
    clearMarks(name) { }
    clearMeasures(name) { }
    setResourceTimingBufferSize(size) { }
}
/**
 * PerformanceNavigation
 */
class PerformanceNavigation {
    constructor() {
        this.type = 0;
        this.redirectCount = 0;
    }
    toJSON() { return {}; }
}
/**
 * PerformanceTiming
 */
class PerformanceTiming {
    constructor() {
        this.navigationStart = Date.now();
    }
    toJSON() { return {}; }
}
/**
 * PerformanceMemory
 */
class PerformanceMemory {
    constructor() {
        this.jsHeapSizeLimit = 0;
        this.totalJSHeapSize = 0;
        this.usedJSHeapSize = 0;
    }
}
/**
 * PerformanceEntry
 */
class PerformanceEntry {
    constructor() {
        this.name = '';
        this.entryType = '';
        this.startTime = 0;
        this.duration = 0;
    }
}
/**
 * CustomElementRegistry
 */
class CustomElementRegistry {
    define(name, constructor, options) {
        // No-op — custom elements not supported in native
    }
    get(name) {
        return undefined;
    }
    whenDefined(name) {
        return Promise.reject(new Error('Custom element not defined'));
    }
    upgrade(root) { }
}
/**
 * Storage
 */
class Storage {
    constructor() {
        this.data = new Map();
    }
    get length() { return this.data.size; }
    key(index) { return Array.from(this.data.keys())[index] ?? null; }
    getItem(key) { return this.data.get(key) ?? null; }
    setItem(key, value) { this.data.set(key, value); }
    removeItem(key) { this.data.delete(key); }
    clear() { this.data.clear(); }
}
/**
 * Console
 */
class Console {
    log(...args) { console.log('[AngNative]', ...args); }
    warn(...args) { console.warn('[AngNative]', ...args); }
    error(...args) { console.error('[AngNative]', ...args); }
    info(...args) { console.info('[AngNative]', ...args); }
    debug(...args) { console.debug('[AngNative]', ...args); }
    table(tabularData, properties) { }
    trace(...args) { }
    group(...args) { }
    groupCollapsed(...args) { }
    groupEnd() { }
    time(label) { }
    timeEnd(label) { }
    timeLog(label, ...args) { }
    assert(condition, ...args) { }
    count(label) { }
    countReset(label) { }
    dir(obj, options) { }
    dirxml(...args) { }
}
/**
 * HTMLCollection
 */
class HTMLCollection {
    constructor(items) { this.items = items; }
    get length() { return this.items.length; }
    item(index) { return this.items[index] ?? null; }
    namedItem(name) { return null; }
    [Symbol.iterator]() { return this.items[Symbol.iterator](); }
}
/**
 * NodeList
 */
class NodeList {
    constructor(items) { this.items = items; }
    get length() { return this.items.length; }
    item(index) { return this.items[index] ?? null; }
    forEach(callback) {
        this.items.forEach((item, idx) => callback(item, idx, this));
    }
    [Symbol.iterator]() { return this.items[Symbol.iterator](); }
}
/**
 * DocumentType
 */
class DocumentType {
    constructor() {
        this.name = 'html';
        this.publicId = '';
        this.systemId = '';
    }
}
/**
 * MediaCapabilities
 */
class MediaCapabilities {
    decodingInfo(config) {
        return Promise.resolve({ supported: true, smooth: true, powerEfficient: true });
    }
    encodingInfo(config) {
        return Promise.resolve({ supported: true, smooth: true, powerEfficient: true });
    }
}
/**
 * StorageManager
 */
class StorageManager {
    estimate() {
        return Promise.resolve({ quota: 100000000, usage: 0 });
    }
    persist() { return Promise.resolve(true); }
    persisted() { return Promise.resolve(true); }
}
/**
 * Permissions
 */
class Permissions {
    query(permissionDesc) {
        return Promise.resolve({ state: 'granted', onchange: null });
    }
}
/**
 * ServiceWorkerContainer
 */
class ServiceWorkerContainer {
    constructor() {
        this.controller = null;
        this.ready = Promise.reject(new Error('Not supported'));
    }
    register() { return Promise.reject(new Error('Not supported')); }
    addEventListener() { }
    removeEventListener() { }
    dispatchEvent() { return true; }
}
/**
 * Clipboard
 */
class Clipboard {
    read() { return Promise.resolve([]); }
    write(data) { return Promise.resolve(); }
    readText() { return Promise.resolve(''); }
    writeText(data) { return Promise.resolve(); }
}
/**
 * CredentialsContainer
 */
class CredentialsContainer {
    create() { return Promise.reject(new Error('Not supported')); }
    store() { return Promise.resolve(); }
    get() { return Promise.resolve(null); }
    preventSilentAccess() { return Promise.resolve(); }
}
/**
 * LockManager
 */
class LockManager {
    request() { return Promise.reject(new Error('Not supported')); }
}
/**
 * WakeLock
 */
class WakeLock {
    request() { return Promise.reject(new Error('Not supported')); }
}
/**
 * NetworkInformation
 */
class NetworkInformation {
    constructor() {
        this.downlink = 10;
        this.effectiveType = '4g';
        this.rtt = 50;
        this.saveData = false;
        this.type = 'wifi';
    }
    addEventListener() { }
    removeEventListener() { }
    dispatchEvent() { return true; }
}
/**
 * Response
 */
class Response {
    constructor(body, init) {
        this.ok = true;
        this.status = 200;
        this.statusText = 'OK';
        this.headers = new Headers();
        this.url = '';
        this.type = 'default';
        this.redirected = false;
        this.body = null;
        this.bodyUsed = false;
        if (typeof body === 'string') {
            this.body = new ReadableStream({
                start(controller) {
                    controller.enqueue(new TextEncoder().encode(body));
                    controller.close();
                }
            });
        }
        if (init) {
            this.status = init.status ?? 200;
            this.statusText = init.statusText ?? 'OK';
            this.ok = this.status >= 200 && this.status < 300;
        }
    }
    async text() {
        return 'Mock response body';
    }
    async json() {
        return {};
    }
    async blob() {
        return new Blob();
    }
    async arrayBuffer() {
        return new ArrayBuffer(0);
    }
    async formData() {
        return new FormData();
    }
    clone() {
        return new Response();
    }
}
/**
 * Headers
 */
class Headers {
    constructor() {
        this.map = new Map();
    }
    append(name, value) { this.map.set(name.toLowerCase(), value); }
    delete(name) { this.map.delete(name.toLowerCase()); }
    get(name) { return this.map.get(name.toLowerCase()) ?? null; }
    has(name) { return this.map.has(name.toLowerCase()); }
    set(name, value) { this.map.set(name.toLowerCase(), value); }
    forEach(callback) {
        this.map.forEach((v, k) => callback(v, k, this));
    }
    keys() { return this.map.keys(); }
    values() { return this.map.values(); }
    entries() { return this.map.entries(); }
    [Symbol.iterator]() { return this.map.entries(); }
}
/**
 * Blob
 */
class Blob {
    constructor() {
        this.size = 0;
        this.type = '';
    }
    slice() { return new Blob(); }
    stream() { return new ReadableStream(); }
    text() { return Promise.resolve(''); }
    arrayBuffer() { return Promise.resolve(new ArrayBuffer(0)); }
}
/**
 * FormData
 */
class FormData {
    append() { }
    delete() { }
    get() { return null; }
    getAll() { return []; }
    has() { return false; }
    set() { }
    forEach() { }
    keys() { return [][Symbol.iterator](); }
    values() { return [][Symbol.iterator](); }
    entries() { return [][Symbol.iterator](); }
    [Symbol.iterator]() { return [][Symbol.iterator](); }
}
/**
 * ReadableStream
 */
class ReadableStream {
    constructor(init) {
        if (init?.start)
            init.start({ enqueue: () => { }, close: () => { } });
    }
    getReader() { return new ReadableStreamDefaultReader(); }
    pipeThrough() { return new ReadableStream(); }
    pipeTo() { return Promise.resolve(); }
    cancel() { return Promise.resolve(); }
    tee() { return [new ReadableStream(), new ReadableStream()]; }
}
/**
 * ReadableStreamDefaultReader
 */
class ReadableStreamDefaultReader {
    constructor() {
        this.closed = Promise.resolve();
    }
    read() { return Promise.resolve({ done: true, value: undefined }); }
    releaseLock() { }
}
/**
 * Crypto
 */
class Crypto {
    constructor() {
        this.subtle = new SubtleCrypto();
    }
    getRandomValues(array) {
        if (array) {
            const view = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
            for (let i = 0; i < view.length; i++)
                view[i] = Math.floor(Math.random() * 256);
        }
        return array;
    }
    randomUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
}
/**
 * SubtleCrypto
 */
class SubtleCrypto {
    encrypt() { return Promise.resolve(new ArrayBuffer(0)); }
    decrypt() { return Promise.resolve(new ArrayBuffer(0)); }
    sign() { return Promise.resolve(new ArrayBuffer(0)); }
    verify() { return Promise.resolve(true); }
    digest() { return Promise.resolve(new ArrayBuffer(0)); }
    generateKey() { return Promise.resolve({}); }
    deriveKey() { return Promise.resolve({}); }
    deriveBits() { return Promise.resolve(new ArrayBuffer(0)); }
    importKey() { return Promise.resolve({}); }
    exportKey() { return Promise.resolve(new ArrayBuffer(0)); }
    wrapKey() { return Promise.resolve(new ArrayBuffer(0)); }
    unwrapKey() { return Promise.resolve({}); }
}
/**
 * Constants for Node types
 */
Node.ELEMENT_NODE = 1;
Node.ATTRIBUTE_NODE = 2;
Node.TEXT_NODE = 3;
Node.CDATA_SECTION_NODE = 4;
Node.ENTITY_REFERENCE_NODE = 5;
Node.ENTITY_NODE = 6;
Node.PROCESSING_INSTRUCTION_NODE = 7;
Node.COMMENT_NODE = 8;
Node.DOCUMENT_NODE = 9;
Node.DOCUMENT_TYPE_NODE = 10;
Node.DOCUMENT_FRAGMENT_NODE = 11;
Node.NOTATION_NODE = 12;
/**
 * Initialize the global DOM shim
 */
function installDomShim() {
    const g = globalThis;
    // Core constructors
    g.Node = Node;
    g.Element = Element;
    g.HTMLElement = HTMLElement;
    g.HTMLDivElement = class extends HTMLElement {
        constructor() { super('div'); }
    };
    g.HTMLSpanElement = class extends HTMLElement {
        constructor() { super('span'); }
    };
    g.HTMLButtonElement = class extends HTMLElement {
        constructor() { super('button'); }
    };
    g.HTMLInputElement = class extends HTMLElement {
        constructor() { super('input'); }
    };
    g.HTMLImageElement = class extends HTMLElement {
        constructor() { super('img'); }
    };
    g.HTMLAnchorElement = class extends HTMLElement {
        constructor() { super('a'); }
    };
    g.HTMLFormElement = class extends HTMLElement {
        constructor() { super('form'); }
    };
    g.HTMLSelectElement = class extends HTMLElement {
        constructor() { super('select'); }
    };
    g.HTMLTextAreaElement = class extends HTMLElement {
        constructor() { super('textarea'); }
    };
    g.HTMLCanvasElement = class extends HTMLElement {
        constructor() { super('canvas'); }
    };
    g.HTMLVideoElement = class extends HTMLElement {
        constructor() { super('video'); }
    };
    g.HTMLAudioElement = class extends HTMLElement {
        constructor() { super('audio'); }
    };
    g.HTMLScriptElement = class extends HTMLElement {
        constructor() { super('script'); }
    };
    g.HTMLStyleElement = class extends HTMLElement {
        constructor() { super('style'); }
    };
    g.HTMLLinkElement = class extends HTMLElement {
        constructor() { super('link'); }
    };
    g.HTMLMetaElement = class extends HTMLElement {
        constructor() { super('meta'); }
    };
    g.HTMLTitleElement = class extends HTMLElement {
        constructor() { super('title'); }
    };
    g.HTMLHeadElement = class extends HTMLElement {
        constructor() { super('head'); }
    };
    g.HTMLBodyElement = class extends HTMLElement {
        constructor() { super('body'); }
    };
    g.HTMLHtmlElement = class extends HTMLElement {
        constructor() { super('html'); }
    };
    g.HTMLParagraphElement = class extends HTMLElement {
        constructor() { super('p'); }
    };
    g.HTMLHeadingElement = class extends HTMLElement {
        constructor() { super('h1'); }
    };
    g.HTMLUListElement = class extends HTMLElement {
        constructor() { super('ul'); }
    };
    g.HTMLOListElement = class extends HTMLElement {
        constructor() { super('ol'); }
    };
    g.HTMLLIElement = class extends HTMLElement {
        constructor() { super('li'); }
    };
    g.HTMLTableElement = class extends HTMLElement {
        constructor() { super('table'); }
    };
    g.HTMLTableRowElement = class extends HTMLElement {
        constructor() { super('tr'); }
    };
    g.HTMLTableCellElement = class extends HTMLElement {
        constructor() { super('td'); }
    };
    g.HTMLTableSectionElement = class extends HTMLElement {
        constructor() { super('tbody'); }
    };
    g.Text = Text;
    g.Comment = Comment;
    g.DocumentFragment = DocumentFragment;
    g.Document = Document;
    g.Window = Window;
    g.Location = Location;
    g.Navigator = Navigator;
    g.Screen = Screen;
    g.History = History;
    g.Performance = Performance;
    g.CustomElementRegistry = CustomElementRegistry;
    g.Storage = Storage;
    g.Console = Console;
    g.HTMLCollection = HTMLCollection;
    g.NodeList = NodeList;
    g.DocumentType = DocumentType;
    g.MediaCapabilities = MediaCapabilities;
    g.StorageManager = StorageManager;
    g.Permissions = Permissions;
    g.ServiceWorkerContainer = ServiceWorkerContainer;
    g.Clipboard = Clipboard;
    g.CredentialsContainer = CredentialsContainer;
    g.LockManager = LockManager;
    g.WakeLock = WakeLock;
    g.NetworkInformation = NetworkInformation;
    g.Response = Response;
    g.Headers = Headers;
    g.Blob = Blob;
    g.FormData = FormData;
    g.ReadableStream = ReadableStream;
    g.ReadableStreamDefaultReader = ReadableStreamDefaultReader;
    g.Crypto = Crypto;
    g.SubtleCrypto = SubtleCrypto;
    g.Event = Event;
    g.CustomEvent = CustomEvent;
    g.EventTarget = EventTarget;
    g.CSSStyleDeclaration = CSSStyleDeclaration;
    g.DOMTokenList = DOMTokenList;
    g.DOMStringMap = DOMStringMap;
    // Global instances
    g.document = new Document();
    g.window = g.document.defaultView = new Window();
    g.self = g.window;
    g.top = g.window;
    g.parent = g.window;
    g.frames = g.window;
    g.navigator = g.window.navigator;
    g.screen = g.window.screen;
    g.history = g.window.history;
    g.location = g.window.location;
    g.performance = g.window.performance;
    g.console = g.window.console;
    g.localStorage = g.window.localStorage;
    g.sessionStorage = g.window.sessionStorage;
    g.customElements = g.window.customElements;
    g.fetch = g.window.fetch.bind(g.window);
    g.crypto = g.window.crypto;
    g.btoa = g.window.btoa.bind(g.window);
    g.atob = g.window.atob.bind(g.window);
    g.setTimeout = g.window.setTimeout.bind(g.window);
    g.clearTimeout = g.window.clearTimeout.bind(g.window);
    g.setInterval = g.window.setInterval.bind(g.window);
    g.clearInterval = g.window.clearInterval.bind(g.window);
    g.requestAnimationFrame = g.window.requestAnimationFrame.bind(g.window);
    g.cancelAnimationFrame = g.window.cancelAnimationFrame.bind(g.window);
    g.queueMicrotask = g.window.queueMicrotask.bind(g.window);
    g.Promise = g.window.Promise;
    g.Map = g.window.Map;
    g.Set = g.window.Set;
    g.WeakMap = g.window.WeakMap;
    g.WeakSet = g.window.WeakSet;
    g.Symbol = g.window.Symbol;
    g.JSON = g.window.JSON;
    g.Math = g.window.Math;
    g.Date = g.window.Date;
    g.RegExp = g.window.RegExp;
    g.Error = g.window.Error;
    g.TypeError = g.window.TypeError;
    g.ReferenceError = g.window.ReferenceError;
    g.RangeError = g.window.RangeError;
    g.SyntaxError = g.window.SyntaxError;
    g.URIError = g.window.URIError;
    g.eval = g.window.eval;
    g.parseInt = g.window.parseInt;
    g.parseFloat = g.window.parseFloat;
    g.isNaN = g.window.isNaN;
    g.isFinite = g.window.isFinite;
    g.decodeURI = g.window.decodeURI;
    g.decodeURIComponent = g.window.decodeURIComponent;
    g.encodeURI = g.window.encodeURI;
    g.encodeURIComponent = g.window.encodeURIComponent;
    g.Object = g.window.Object;
    g.Array = g.window.Array;
    g.String = g.window.String;
    g.Number = g.window.Number;
    g.Boolean = g.window.Boolean;
    g.Function = g.window.Function;
    g.ArrayBuffer = g.window.ArrayBuffer;
    g.DataView = g.window.DataView;
    g.Int8Array = g.window.Int8Array;
    g.Uint8Array = g.window.Uint8Array;
    g.Uint8ClampedArray = g.window.Uint8ClampedArray;
    g.Int16Array = g.window.Int16Array;
    g.Uint16Array = g.window.Uint16Array;
    g.Int32Array = g.window.Int32Array;
    g.Uint32Array = g.window.Uint32Array;
    g.Float32Array = g.window.Float32Array;
    g.Float64Array = g.window.Float64Array;
    // Document ready state
    g.document.readyState = 'complete';
    // Create basic document structure
    const html = g.document.createElement('html');
    const head = g.document.createElement('head');
    const body = g.document.createElement('body');
    html.appendChild(head);
    html.appendChild(body);
    g.document.documentElement = html;
    g.document.head = head;
    g.document.body = body;
    g.document.appendChild(html);
    // Angular needs these
    g.HTMLElement.prototype.focus = function () { };
    g.HTMLElement.prototype.blur = function () { };
    g.HTMLElement.prototype.click = function () {
        const event = { type: 'click', target: this, currentTarget: this };
        const nodeId = getNodeId(this);
        if (nodeId !== undefined) {
            dispatchEvent(nodeId, 'click', event);
        }
    };
    // MutationObserver (minimal)
    g.MutationObserver = class MutationObserver {
        constructor(callback) { }
        observe() { }
        disconnect() { }
        takeRecords() { return []; }
    };
    // IntersectionObserver (minimal)
    g.IntersectionObserver = class IntersectionObserver {
        constructor() { }
        observe() { }
        unobserve() { }
        disconnect() { }
        takeRecords() { return []; }
    };
    // ResizeObserver (minimal)
    g.ResizeObserver = class ResizeObserver {
        constructor() { }
        observe() { }
        unobserve() { }
        disconnect() { }
    };
    console.log('[AngNative] DOM shim installed');
}
// Auto-install when evaluated
installDomShim();
export {};
