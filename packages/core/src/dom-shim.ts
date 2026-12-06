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

declare const na_createElement: (tag: string) => number;
declare const na_appendChild: (parentId: number, childId: number) => void;
declare const na_setStyle: (nodeId: number, key: string, value: string) => void;
declare const na_setProperty: (nodeId: number, key: string, value: any) => void;
declare const na_setTextContent: (nodeId: number, text: string) => void;
declare const na_addEventListener: (nodeId: number, event: string, listenerId: number) => void;
declare const na_removeEventListener: (nodeId: number, event: string, listenerId: number) => void;
declare const na_flush: () => void;

type NodeId = number;

/** Unique ID generator for native nodes */
let nextNodeId = 1;
function allocateNodeId(): NodeId {
  return nextNodeId++;
}

/** WeakMap to store native node ID on JS wrapper objects */
const nodeIdMap = new WeakMap<object, NodeId>();

function getNodeId(obj: object): NodeId | undefined {
  return nodeIdMap.get(obj);
}

function setNodeId(obj: object, id: NodeId): void {
  nodeIdMap.set(obj, id);
}

/** Event listener registry: nodeId -> eventName -> Set<listenerFn> */
const eventListeners = new Map<NodeId, Map<string, Set<Function>>>();

function addEventListener(nodeId: NodeId, eventName: string, listener: Function): number {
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

function removeEventListener(nodeId: NodeId, eventName: string, listener: Function): boolean {
  const nodeMap = eventListeners.get(nodeId);
  if (!nodeMap) return false;
  const set = nodeMap.get(eventName);
  if (!set || !set.has(listener)) return false;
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

function dispatchEvent(nodeId: NodeId, eventName: string, event: any): boolean {
  const nodeMap = eventListeners.get(nodeId);
  if (!nodeMap) return false;
  const set = nodeMap.get(eventName);
  if (!set || set.size === 0) return false;
  for (const listener of set) {
    try {
      listener(event);
    } catch (e) {
      console.error(`Error in event listener for ${eventName}:`, e);
    }
  }
  return true;
}

/**
 * EventTarget base
 */
type EventListener = (event: Event) => void;
type EventListenerObject = { handleEvent: (event: Event) => void };
type EventListenerOrEventListenerObject = EventListener | EventListenerObject;

class EventTarget {
  private listeners: Map<string, Set<EventListenerOrEventListenerObject>> = new Map();

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void {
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
        const nativeListener = (event: any) => {
          if (typeof listener === 'function') {
            listener(event);
          } else if (listener && typeof listener.handleEvent === 'function') {
            listener.handleEvent(event);
          }
        };
        addEventListener(nodeId, type, nativeListener);
      }
    }
  }

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions
  ): void {
    const set = this.listeners.get(type);
    if (set) {
      set.delete(listener);
      // Also remove from native if this is a native element
      if (this instanceof Element) {
        const nodeId = getNodeId(this);
        if (nodeId !== undefined) {
          na_removeEventListener(nodeId, type, 0); // listenerId not tracked, use 0
        }
      }
    }
  }

  dispatchEvent(event: Event): boolean {
    event.target = this;
    event.currentTarget = this;
    const set = this.listeners.get(event.type);
    if (!set) return true;
    let prevented = false;
    for (const listener of set) {
      if (typeof listener === 'function') {
        listener(event);
      } else if (listener && typeof listener.handleEvent === 'function') {
        listener.handleEvent(event);
      }
      if (event.defaultPrevented) prevented = true;
    }
    return !prevented;
  }
}

/**
 * Base Node class — mirrors DOM Node interface minimally
 */
class Node extends EventTarget {
  static readonly ELEMENT_NODE = 1;
  static readonly ATTRIBUTE_NODE = 2;
  static readonly TEXT_NODE = 3;
  static readonly CDATA_SECTION_NODE = 4;
  static readonly ENTITY_REFERENCE_NODE = 5;
  static readonly ENTITY_NODE = 6;
  static readonly PROCESSING_INSTRUCTION_NODE = 7;
  static readonly COMMENT_NODE = 8;
  static readonly DOCUMENT_NODE = 9;
  static readonly DOCUMENT_TYPE_NODE = 10;
  static readonly DOCUMENT_FRAGMENT_NODE = 11;
  static readonly NOTATION_NODE = 12;

  readonly nodeType: number;
  readonly nodeName: string;
  parentNode: Node | null = null;
  childNodes: Node[] = [];
  firstChild: Node | null = null;
  lastChild: Node | null = null;
  nextSibling: Node | null = null;
  previousSibling: Node | null = null;
  ownerDocument: Document | null = null;

  constructor(nodeType: number, nodeName: string) {
    super();
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    const id = allocateNodeId();
    setNodeId(this, id);
  }

  appendChild<T extends Node>(child: T): T {
    const parentId = getNodeId(this);
    const childId = getNodeId(child);
    if (parentId === undefined || childId === undefined) {
      throw new Error('Node not attached to native tree');
    }

    // Remove from previous parent
    if (child.parentNode) {
      const idx = child.parentNode.childNodes.indexOf(child);
      if (idx >= 0) child.parentNode.childNodes.splice(idx, 1);
      child.parentNode = null;
    }

    // Update sibling links
    if (this.lastChild) {
      this.lastChild.nextSibling = child;
      child.previousSibling = this.lastChild;
    } else {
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

  insertBefore<T extends Node>(newNode: T, refNode: Node | null): T {
    if (!refNode) {
      return this.appendChild(newNode);
    }
    const parentId = getNodeId(this);
    const childId = getNodeId(newNode);
    if (parentId === undefined || childId === undefined) {
      throw new Error('Node not attached to native tree');
    }

    const idx = this.childNodes.indexOf(refNode);
    if (idx < 0) throw new Error('Reference node not a child');

    // Remove from previous parent
    if (newNode.parentNode) {
      const oldIdx = newNode.parentNode.childNodes.indexOf(newNode);
      if (oldIdx >= 0) newNode.parentNode.childNodes.splice(oldIdx, 1);
      newNode.parentNode = null;
    }

    // Update sibling links
    newNode.previousSibling = refNode.previousSibling;
    newNode.nextSibling = refNode;
    refNode.previousSibling = newNode;
    if (newNode.previousSibling) {
      newNode.previousSibling.nextSibling = newNode;
    } else {
      this.firstChild = newNode;
    }
    newNode.parentNode = this;
    this.childNodes.splice(idx, 0, newNode);

    // Native insertBefore not directly exposed; use appendChild + reorder logic
    // For simplicity, we append and let the native tree handle order via index
    na_appendChild(parentId, childId);
    return newNode;
  }

  removeChild<T extends Node>(child: T): T {
    const parentId = getNodeId(this);
    const childId = getNodeId(child);
    if (parentId === undefined || childId === undefined) {
      throw new Error('Node not attached to native tree');
    }

    const idx = this.childNodes.indexOf(child);
    if (idx < 0) throw new Error('Child not found');

    this.childNodes.splice(idx, 1);
    if (child.previousSibling) {
      child.previousSibling.nextSibling = child.nextSibling;
    } else {
      this.firstChild = child.nextSibling;
    }
    if (child.nextSibling) {
      child.nextSibling.previousSibling = child.previousSibling;
    } else {
      this.lastChild = child.previousSibling;
    }
    child.parentNode = null;
    child.nextSibling = null;
    child.previousSibling = null;

    // Native removal would need a separate API; for now mark as detached
    return child;
  }

  replaceChild<T extends Node>(newChild: Node, oldChild: T): T {
    this.insertBefore(newChild, oldChild);
    this.removeChild(oldChild);
    return oldChild;
  }

  cloneNode(deep = false): Node {
    let clone: Node;
    if (this instanceof Element) {
      clone = new Element(this.tagName);
      (clone as Element).attributes = new Map(this.attributes);
      (clone as Element).id = this.id;
      (clone as Element).className = this.className;
      // Recreate style and classList for the clone
      (clone as Element).style = new CSSStyleDeclaration(clone as Element);
      (clone as Element).classList = new DOMTokenList(clone as Element);
      // Copy styles
      for (let i = 0; i < this.style.length; i++) {
        const key = this.style.item(i);
        const value = this.style.getPropertyValue(key);
        (clone as Element).style.setProperty(key, value);
      }
      // Copy classList tokens
      for (const token of this.classList) {
        (clone as Element).classList.add(token);
      }
    } else if (this instanceof Text) {
      clone = new Text(this.data);
    } else if (this instanceof Comment) {
      clone = new Comment(this.data);
    } else {
      clone = new Node(this.nodeType, this.nodeName);
    }
    
    if (deep) {
      for (const child of this.childNodes) {
        clone.appendChild(child.cloneNode(true));
      }
    }
    return clone;
  }
 
  contains(other: Node | null): boolean {
    if (!other) return false;
    let current: Node | null = other;
    while (current) {
      if (current === this) return true;
      current = current.parentNode;
    }
    return false;
  }

  getRootNode(): Node {
    let current: Node = this;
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
  attributes: Map<string, string> = new Map();
  style: CSSStyleDeclaration;
  classList: DOMTokenList;
  tagName: string;
  id: string = '';
  className: string = '';

  constructor(tagName: string) {
    super(Node.ELEMENT_NODE, tagName.toUpperCase());
    this.tagName = tagName.toUpperCase();
    this.style = new CSSStyleDeclaration(this);
    this.classList = new DOMTokenList(this);
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name.toLowerCase()) ?? null;
  }

  setAttribute(name: string, value: string): void {
    const lowerName = name.toLowerCase();
    this.attributes.set(lowerName, value);
    const nodeId = getNodeId(this);
    if (nodeId !== undefined) {
      na_setProperty(nodeId, `attr:${lowerName}`, value);
    }
  }

  removeAttribute(name: string): void {
    const lowerName = name.toLowerCase();
    this.attributes.delete(lowerName);
    const nodeId = getNodeId(this);
    if (nodeId !== undefined) {
      na_setProperty(nodeId, `attr:${lowerName}`, null);
    }
  }

  hasAttribute(name: string): boolean {
    return this.attributes.has(name.toLowerCase());
  }

  getAttributeNames(): string[] {
    return Array.from(this.attributes.keys());
  }

  setAttributeNS(namespace: string | null, qualifiedName: string, value: string): void {
    this.setAttribute(qualifiedName, value);
  }

  getAttributeNS(namespace: string | null, localName: string): string | null {
    return this.getAttribute(localName);
  }

  removeAttributeNS(namespace: string | null, localName: string): void {
    this.removeAttribute(localName);
  }

  // Element-specific
  focus(): void {
    // No-op in native
  }

  blur(): void {
    // No-op in native
  }

  click(): void {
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
  _innerHTML: string = '';
  _outerHTML: string = '';
  _textContent: string = '';
  dataset: DOMStringMap = new DOMStringMap();
  hidden: boolean = false;
  title: string = '';
  lang: string = '';
  dir: string = '';
  accessKey: string = '';
  draggable: boolean = false;
  spellcheck: boolean = true;
  translate: boolean = true;

  constructor(tagName: string) {
    super(tagName);
  }

  set innerHTML(html: string) {
    this._innerHTML = html;
    // In real DOM this would parse HTML; we just set textContent for simplicity
    this.textContent = html.replace(/<[^>]*>/g, '');
  }

  get innerHTML(): string {
    return this._innerHTML;
  }

  get outerHTML(): string {
    const attrs = Array.from(this.attributes.entries())
      .map(([k, v]) => `${k}="${v}"`)
      .join(' ');
    return `<${this.tagName.toLowerCase()}${attrs ? ' ' + attrs : ''}>${this._innerHTML}</${this.tagName.toLowerCase()}>`;
  }

  set textContent(value: string) {
    this._textContent = value;
    this.childNodes = [];
    this.firstChild = null;
    this.lastChild = null;
    const nodeId = getNodeId(this);
    if (nodeId !== undefined) {
      na_setTextContent(nodeId, value);
    }
  }

  get textContent(): string {
    return this._textContent ?? '';
  }
}

/**
 * Specific HTML Element classes
 */
class HTMLDivElement extends HTMLElement { constructor() { super('div'); } }
class HTMLSpanElement extends HTMLElement { constructor() { super('span'); } }
class HTMLButtonElement extends HTMLElement { constructor() { super('button'); } }
class HTMLInputElement extends HTMLElement { constructor() { super('input'); } }
class HTMLImageElement extends HTMLElement { constructor() { super('img'); } }
class HTMLAnchorElement extends HTMLElement { constructor() { super('a'); } }
class HTMLFormElement extends HTMLElement { constructor() { super('form'); } }
class HTMLSelectElement extends HTMLElement { constructor() { super('select'); } }
class HTMLTextAreaElement extends HTMLElement { constructor() { super('textarea'); } }
class HTMLCanvasElement extends HTMLElement { constructor() { super('canvas'); } }
class HTMLVideoElement extends HTMLElement { constructor() { super('video'); } }
class HTMLAudioElement extends HTMLElement { constructor() { super('audio'); } }
class HTMLScriptElement extends HTMLElement { constructor() { super('script'); } }
class HTMLParagraphElement extends HTMLElement { constructor() { super('p'); } }
class HTMLHeadingElement extends HTMLElement { constructor(tagName: string) { super(tagName); } }
class HTMLTableElement extends HTMLElement { constructor() { super('table'); } }
class HTMLTableRowElement extends HTMLElement { constructor() { super('tr'); } }
class HTMLTableCellElement extends HTMLElement { constructor() { super('td'); } }
class HTMLTableSectionElement extends HTMLElement { constructor() { super('tbody'); } }
class HTMLLIElement extends HTMLElement { constructor() { super('li'); } }
class HTMLUListElement extends HTMLElement { constructor() { super('ul'); } }
class HTMLOListElement extends HTMLElement { constructor() { super('ol'); } }
class HTMLLabelElement extends HTMLElement { constructor() { super('label'); } }
class HTMLFieldSetElement extends HTMLElement { constructor() { super('fieldset'); } }
class HTMLLegendElement extends HTMLElement { constructor() { super('legend'); } }
class HTMLOptionElement extends HTMLElement { constructor() { super('option'); } }
class HTMLOptGroupElement extends HTMLElement { constructor() { super('optgroup'); } }
class HTMLStyleElement extends HTMLElement { constructor() { super('style'); } }
class HTMLLinkElement extends HTMLElement { constructor() { super('link'); } }
class HTMLMetaElement extends HTMLElement { constructor() { super('meta'); } }
class HTMLTitleElement extends HTMLElement { constructor() { super('title'); } }
class HTMLBaseElement extends HTMLElement { constructor() { super('base'); } }
class HTMLHeadElement extends HTMLElement { constructor() { super('head'); } }
class HTMLBodyElement extends HTMLElement { constructor() { super('body'); } }
class HTMLHtmlElement extends HTMLElement { constructor() { super('html'); } }

/**
 * Text node
 */
class Text extends Node {
  data: string = '';
  wholeText: string = '';

  constructor(data: string) {
    super(Node.TEXT_NODE, '#text');
    this.data = data;
    this.wholeText = data;
    const nodeId = getNodeId(this);
    if (nodeId !== undefined) {
      na_setTextContent(nodeId, data);
    }
  }

  set textContent(value: string) {
    this.data = value;
    this.wholeText = value;
    const nodeId = getNodeId(this);
    if (nodeId !== undefined) {
      na_setTextContent(nodeId, value);
    }
  }

  get textContent(): string {
    return this.data;
  }
}

/**
 * Comment node
 */
class Comment extends Node {
  data: string = '';
  constructor(data: string) {
    super(Node.COMMENT_NODE, '#comment');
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
  private element: Element;
  private styles: Map<string, string> = new Map();

  constructor(element: Element) {
    this.element = element;
  }

  setProperty(property: string, value: string, priority?: string): void {
    this.styles.set(property, value);
    const nodeId = getNodeId(this.element);
    if (nodeId !== undefined) {
      na_setStyle(nodeId, property, value);
    }
  }

  getPropertyValue(property: string): string {
    return this.styles.get(property) ?? '';
  }

  removeProperty(property: string): string {
    const value = this.styles.get(property) ?? '';
    this.styles.delete(property);
    const nodeId = getNodeId(this.element);
    if (nodeId !== undefined) {
      na_setStyle(nodeId, property, '');
    }
    return value;
  }

  getPropertyPriority(property: string): string {
    return ''; // Not tracking priority
  }

  item(index: number): string {
    return Array.from(this.styles.keys())[index] ?? '';
  }

  get length(): number {
    return this.styles.size;
  }

  get cssText(): string {
    return Array.from(this.styles.entries())
      .map(([k, v]) => `${k}: ${v}`)
      .join('; ');
  }

  set cssText(text: string) {
    this.styles.clear();
    for (const decl of text.split(';')) {
      const [prop, val] = decl.split(':').map(s => s.trim());
      if (prop && val) {
        this.setProperty(prop, val);
      }
    }
  }

  // Proxy for camelCase access
  getProperty(prop: string): string {
    return this.getPropertyValue(prop);
  }

  // Allow direct property access (e.g., style.color)
  [key: string]: any;
}

/**
 * DOMTokenList for classList
 */
class DOMTokenList {
  private element: Element;
  private tokens: Set<string> = new Set();

  constructor(element: Element) {
    this.element = element;
    const className = element.getAttribute('class') ?? '';
    for (const token of className.split(/\s+/)) {
      if (token) this.tokens.add(token);
    }
  }

  add(...tokens: string[]): void {
    for (const token of tokens) this.tokens.add(token);
    this.sync();
  }

  remove(...tokens: string[]): void {
    for (const token of tokens) this.tokens.delete(token);
    this.sync();
  }

  toggle(token: string, force?: boolean): boolean {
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
    } else {
      this.add(token);
      return true;
    }
  }

  contains(token: string): boolean {
    return this.tokens.has(token);
  }

  replace(oldToken: string, newToken: string): boolean {
    if (!this.tokens.has(oldToken)) return false;
    this.tokens.delete(oldToken);
    this.tokens.add(newToken);
    this.sync();
    return true;
  }

  item(index: number): string | null {
    return Array.from(this.tokens)[index] ?? null;
  }

  get length(): number {
    return this.tokens.size;
  }

  toString(): string {
    return Array.from(this.tokens).join(' ');
  }

  private sync(): void {
    this.element.setAttribute('class', this.toString());
  }

  [Symbol.iterator](): Iterator<string> {
    return this.tokens[Symbol.iterator]();
  }
}

/**
 * DOMStringMap for dataset
 */
class DOMStringMap {
  private data: Map<string, string> = new Map();

  get(key: string): string | undefined {
    return this.data.get(key);
  }

  set(key: string, value: string): void {
    this.data.set(key, value);
  }

  delete(key: string): boolean {
    return this.data.delete(key);
  }

  has(key: string): boolean {
    return this.data.has(key);
  }

  keys(): IterableIterator<string> {
    return this.data.keys();
  }

  values(): IterableIterator<string> {
    return this.data.values();
  }

  entries(): IterableIterator<[string, string]> {
    return this.data.entries();
  }

  [Symbol.iterator](): IterableIterator<[string, string]> {
    return this.data.entries();
  }
}

/**
 * Event class
 */
class Event {
  type: string;
  target: EventTarget | null = null;
  currentTarget: EventTarget | null = null;
  bubbles: boolean = false;
  cancelable: boolean = false;
  defaultPrevented: boolean = false;
  timeStamp: number = Date.now();
  isTrusted: boolean = false;
  eventPhase: number = 0;
  cancelBubble: boolean = false;
  composed: boolean = false;
  returnValue: boolean = true;
  srcElement: EventTarget | null = null;
  static readonly AT_TARGET = 2;
  static readonly BUBBLING_PHASE = 3;
  static readonly CAPTURING_PHASE = 1;
  static readonly NONE = 0;

  constructor(type: string, options?: { bubbles?: boolean; cancelable?: boolean }) {
    this.type = type;
    this.bubbles = options?.bubbles ?? false;
    this.cancelable = options?.cancelable ?? false;
  }

  preventDefault(): void {
    this.defaultPrevented = true;
    this.returnValue = false;
  }

  stopPropagation(): void {
    this.cancelBubble = true;
  }

  stopImmediatePropagation(): void {
    this.cancelBubble = true;
  }

  composedPath(): EventTarget[] {
    return this.target ? [this.target] : [];
  }

  initEvent(type: string, bubbles?: boolean, cancelable?: boolean): void {
    this.type = type;
    this.bubbles = bubbles ?? false;
    this.cancelable = cancelable ?? false;
  }
}

/**
 * CustomEvent
 */
class CustomEvent<T = any> extends Event {
  detail: T;
  constructor(type: string, options?: { detail?: T; bubbles?: boolean; cancelable?: boolean }) {
    super(type, options);
    this.detail = options?.detail as T;
  }
}
 
/**
 * Document class — the main entry point
 */
class Document extends Node {
  doctype: DocumentType | null = null;
  documentElement: HTMLElement | null = null;
  head: HTMLElement | null = null;
  body: HTMLElement | null = null;
  location: Location;
  referrer: string = '';
  cookie: string = '';
  title: string = '';
  charset: string = 'UTF-8';
  compatMode: string = 'CSS1Compat';
  characterSet: string = 'UTF-8';
  contentType: string = 'text/html';
  URL: string = 'https://angnative.local/';
  documentURI: string = 'https://angnative.local/';
  origin: string = 'https://angnative.local';
  baseURI: string = 'https://angnative.local/';
  readyState: DocumentReadyState = 'complete';

  constructor() {
    super(Node.DOCUMENT_NODE, '#document');
    this.ownerDocument = this;
    this.location = new Location(this);
  }

  createElement(tagName: string, options?: ElementCreationOptions): HTMLElement {
    const tag = tagName.toLowerCase();
    let element: HTMLElement;
    
    switch (tag) {
      case 'div': element = new HTMLDivElement(); break;
      case 'span': element = new HTMLSpanElement(); break;
      case 'button': element = new HTMLButtonElement(); break;
      case 'input': element = new HTMLInputElement(); break;
      case 'img': element = new HTMLImageElement(); break;
      case 'a': element = new HTMLAnchorElement(); break;
      case 'form': element = new HTMLFormElement(); break;
      case 'select': element = new HTMLSelectElement(); break;
      case 'textarea': element = new HTMLTextAreaElement(); break;
      case 'canvas': element = new HTMLCanvasElement(); break;
      case 'video': element = new HTMLVideoElement(); break;
      case 'audio': element = new HTMLAudioElement(); break;
      case 'script': element = new HTMLScriptElement(); break;
      case 'style': element = new HTMLStyleElement(); break;
      case 'link': element = new HTMLLinkElement(); break;
      case 'meta': element = new HTMLMetaElement(); break;
      case 'title': element = new HTMLTitleElement(); break;
      case 'head': element = new HTMLHeadElement(); break;
      case 'body': element = new HTMLBodyElement(); break;
      case 'html': element = new HTMLHtmlElement(); break;
      case 'p': element = new HTMLParagraphElement(); break;
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6': element = new HTMLHeadingElement(tag); break;
      case 'ul': element = new HTMLUListElement(); break;
      case 'ol': element = new HTMLOListElement(); break;
      case 'li': element = new HTMLLIElement(); break;
      case 'label': element = new HTMLLabelElement(); break;
      case 'fieldset': element = new HTMLFieldSetElement(); break;
      case 'legend': element = new HTMLLegendElement(); break;
      case 'option': element = new HTMLOptionElement(); break;
      case 'optgroup': element = new HTMLOptGroupElement(); break;
      case 'table': element = new HTMLTableElement(); break;
      case 'tr': element = new HTMLTableRowElement(); break;
      case 'td':
      case 'th': element = new HTMLTableCellElement(); break;
      case 'thead':
      case 'tbody':
      case 'tfoot': element = new HTMLTableSectionElement(); break;
      default: element = new HTMLElement(tag);
    }
    
    element.ownerDocument = this;
    const nodeId = na_createElement(tag);
    setNodeId(element, nodeId);
    return element;
  }

  createElementNS(namespaceURI: string, qualifiedName: string): Element {
    return this.createElement(qualifiedName);
  }

  createTextNode(data: string): Text {
    const text = new Text(data);
    text.ownerDocument = this;
    return text;
  }

  createComment(data: string): Comment {
    const comment = new Comment(data);
    comment.ownerDocument = this;
    return comment;
  }

  createDocumentFragment(): DocumentFragment {
    const fragment = new DocumentFragment();
    fragment.ownerDocument = this;
    return fragment;
  }

  createEvent(type: string): Event {
    return new Event(type);
  }

  createCustomEvent<T>(type: string, options?: { detail?: T }): CustomEvent<T> {
    return new CustomEvent(type, { detail: options?.detail });
  }

  getElementById(id: string): HTMLElement | null {
    // Not implemented — would need a global registry
    return null;
  }

  getElementsByTagName(tagName: string): HTMLCollection {
    return new HTMLCollection([]);
  }

  getElementsByClassName(className: string): HTMLCollection {
    return new HTMLCollection([]);
  }

  querySelector(selector: string): Element | null {
    return null; // Not implemented
  }

  querySelectorAll(selector: string): NodeList {
    return new NodeList([]);
  }

  write(text: string): void {
    // No-op
  }

  writeln(text: string): void {
    // No-op
  }

  open(): Document {
    return this;
  }

  close(): void {
    // No-op
  }

  adoptNode(node: Node): Node {
    node.ownerDocument = this;
    return node;
  }

  importNode(node: Node, deep: boolean): Node {
    return node.cloneNode(deep);
  }
}

/**
 * Window class — global scope
 */
class Window extends EventTarget {
  document: Document;
  window: Window;
  self: Window;
  top: Window;
  parent: Window;
  frames: Window;
  opener: Window | null = null;
  name: string = '';
  closed: boolean = false;
  length: number = 0;
  customElements: CustomElementRegistry;
  localStorage: Storage;
  sessionStorage: Storage;
  console: Console;
  navigator: Navigator;
  screen: Screen;
  history: History;
  location: Location;
  performance: Performance;
  devicePixelRatio: number = 1;
  innerWidth: number = 390;
  innerHeight: number = 844;
  outerWidth: number = 390;
  outerHeight: number = 844;
  scrollX: number = 0;
  scrollY: number = 0;
  pageXOffset: number = 0;
  pageYOffset: number = 0;
  requestAnimationFrame: (callback: FrameRequestCallback) => number;
  cancelAnimationFrame: (handle: number) => void;
  setTimeout: (handler: TimerHandler, timeout?: number, ...args: any[]) => number;
  clearTimeout: (handle: number) => void;
  setInterval: (handler: TimerHandler, timeout?: number, ...args: any[]) => number;
  clearInterval: (handle: number) => void;
  queueMicrotask: (callback: () => void) => void;
  btoa: (data: string) => string;
  atob: (data: string) => string;
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  crypto: Crypto;
  ArrayBuffer: typeof ArrayBuffer;
  DataView: typeof DataView;
  Int8Array: typeof Int8Array;
  Uint8Array: typeof Uint8Array;
  Uint8ClampedArray: typeof Uint8ClampedArray;
  Int16Array: typeof Int16Array;
  Uint16Array: typeof Uint16Array;
  Int32Array: typeof Int32Array;
  Uint32Array: typeof Uint32Array;
  Float32Array: typeof Float32Array;
  Float64Array: typeof Float64Array;
  Promise: typeof Promise;
  Map: typeof Map;
  Set: typeof Set;
  WeakMap: typeof WeakMap;
  WeakSet: typeof WeakSet;
  Symbol: typeof Symbol;
  JSON: typeof JSON;
  Math: typeof Math;
  Date: typeof Date;
  RegExp: typeof RegExp;
  Error: typeof Error;
  TypeError: typeof TypeError;
  ReferenceError: typeof ReferenceError;
  RangeError: typeof RangeError;
  SyntaxError: typeof SyntaxError;
  URIError: typeof URIError;
  eval: typeof eval;
  parseInt: typeof parseInt;
  parseFloat: typeof parseFloat;
  isNaN: typeof isNaN;
  isFinite: typeof isFinite;
  decodeURI: typeof decodeURI;
  decodeURIComponent: typeof decodeURIComponent;
  encodeURI: typeof encodeURI;
  encodeURIComponent: typeof encodeURIComponent;
  Object: typeof Object;
  Array: typeof Array;
  String: typeof String;
  Number: typeof Number;
  Boolean: typeof Boolean;
  Function: typeof Function;

  constructor(existingDocument?: Document) {
    super();
    this.document = existingDocument ?? new Document();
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
    this.crypto = new Crypto();

    // Timer shims using native timer capability
    let timerId = 1;
    const timers = new Map<number, { callback: TimerHandler; args: any[]; repeat: boolean }>();

    this.setTimeout = ((handler: TimerHandler, timeout = 0, ...args: any[]) => {
      const id = timerId++;
      timers.set(id, { callback: handler, args, repeat: false });
      // In real implementation, use na_setTimer native capability
      setTimeout(() => {
        const timer = timers.get(id);
        if (timer) {
          if (typeof timer.callback === 'function') timer.callback(...timer.args);
          else eval(String(timer.callback));
          if (!timer.repeat) timers.delete(id);
        }
      }, timeout);
      return id;
    }) as any;

    this.clearTimeout = ((handle: number) => {
      timers.delete(handle);
    }) as any;

    this.setInterval = ((handler: TimerHandler, timeout = 0, ...args: any[]) => {
      const id = timerId++;
      timers.set(id, { callback: handler, args, repeat: true });
      setInterval(() => {
        const timer = timers.get(id);
        if (timer) {
          if (typeof timer.callback === 'function') timer.callback(...timer.args);
          else eval(String(timer.callback));
        }
      }, timeout);
      return id;
    }) as any;

    this.clearInterval = ((handle: number) => {
      timers.delete(handle);
    }) as any;

    this.requestAnimationFrame = ((callback: FrameRequestCallback) => {
      return setTimeout(callback, 16);
    }) as any;

    this.cancelAnimationFrame = ((handle: number) => {
      clearTimeout(handle);
    }) as any;

    this.queueMicrotask = ((callback: () => void) => {
      Promise.resolve().then(callback);
    }) as any;

    this.btoa = (data: string) => Buffer.from(data, 'binary').toString('base64');
    this.atob = (data: string) => Buffer.from(data, 'base64').toString('binary');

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

  alert(message: string): void {
    console.log('[alert]', message);
  }

  confirm(message: string): boolean {
    console.log('[confirm]', message);
    return true;
  }

  prompt(message: string, defaultValue?: string): string | null {
    console.log('[prompt]', message, defaultValue);
    return defaultValue ?? null;
  }

  postMessage(message: any, targetOrigin: string, transfer?: Transferable[]): void {
    // No-op
  }

  close(): void {
    this.closed = true;
  }

  focus(): void {
    // No-op
  }

  blur(): void {
    // No-op
  }

  scroll(x: number | ScrollToOptions, y?: number): void {
    // No-op
  }

  scrollTo(x: number | ScrollToOptions, y?: number): void {
    // No-op
  }

  scrollBy(x: number | ScrollToOptions, y?: number): void {
    // No-op
  }
}

/**
 * Location
 */
class Location {
  private document: Document;
  href: string = 'https://angnative.local/';
  origin: string = 'https://angnative.local';
  protocol: string = 'https:';
  host: string = 'angnative.local';
  hostname: string = 'angnative.local';
  port: string = '';
  pathname: string = '/';
  search: string = '';
  hash: string = '';

  constructor(document: Document) {
    this.document = document;
  }

  assign(url: string): void {
    this.href = url;
    this.parse();
  }

  replace(url: string): void {
    this.assign(url);
  }

  reload(forcedReload?: boolean): void {
    // No-op
  }

  toString(): string {
    return this.href;
  }

  private parse(): void {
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
    } catch {
      // Ignore parse errors
    }
  }
}

/**
 * Navigator
 */
class Navigator {
  userAgent: string = 'AngNative/1.0 (QuickJS)';
  appName: string = 'AngNative';
  appVersion: string = '1.0';
  platform: string = 'AngNative';
  language: string = 'en-US';
  languages: string[] = ['en-US', 'en'];
  cookieEnabled: boolean = true;
  onLine: boolean = true;
  hardwareConcurrency: number = 4;
  deviceMemory: number = 4;
  maxTouchPoints: number = 5;
  connection: NetworkInformation | null = null;
  mediaCapabilities: MediaCapabilities = new MediaCapabilities();
  storage: StorageManager = new StorageManager();
  permissions: Permissions = new Permissions();
  serviceWorker: ServiceWorkerContainer = new ServiceWorkerContainer();
  clipboard: Clipboard = new Clipboard();
  credentials: CredentialsContainer = new CredentialsContainer();
  locks: LockManager = new LockManager();
  pdfViewerEnabled: boolean = false;
  wakeLock: WakeLock = new WakeLock();

  javaEnabled(): boolean {
    return false;
  }

  sendBeacon(url: string, data?: BodyInit | null): boolean {
    return true;
  }

  vibrate(pattern: number | number[]): boolean {
    return true;
  }
}

/**
 * Screen
 */
class Screen {
  width: number = 390;
  height: number = 844;
  availWidth: number = 390;
  availHeight: number = 844;
  colorDepth: number = 24;
  pixelDepth: number = 24;
  orientation: ScreenOrientation = new ScreenOrientation();
}

/**
 * ScreenOrientation
 */
class ScreenOrientation {
  type: string = 'portrait-primary';
  angle: number = 0;
  lock(orientation: string): Promise<void> {
    return Promise.resolve();
  }
  unlock(): void {}
  addEventListener(): void {}
  removeEventListener(): void {}
  dispatchEvent(): boolean { return true; }
}

/**
 * History
 */
class History {
  length: number = 1;
  scrollRestoration: ScrollRestoration = 'auto';
  state: any = null;

  back(): void {}
  forward(): void {}
  go(delta: number): void {}
  pushState(data: any, unused: string, url?: string | URL | null): void {}
  replaceState(data: any, unused: string, url?: string | URL | null): void {}
}

/**
 * Performance
 */
class Performance {
  timeOrigin: number = Date.now();
  navigation: PerformanceNavigation = new PerformanceNavigation();
  timing: PerformanceTiming = new PerformanceTiming();
  memory: PerformanceMemory | null = null;

  now(): number {
    return Date.now() - this.timeOrigin;
  }

  mark(name: string): void {}
  measure(name: string, startMark?: string, endMark?: string): void {}
  getEntries(): PerformanceEntry[] { return []; }
  getEntriesByType(type: string): PerformanceEntry[] { return []; }
  getEntriesByName(name: string, type?: string): PerformanceEntry[] { return []; }
  clearMarks(name?: string): void {}
  clearMeasures(name?: string): void {}
  setResourceTimingBufferSize(size: number): void {}
}

/**
 * PerformanceNavigation
 */
class PerformanceNavigation {
  type: number = 0;
  redirectCount: number = 0;
  toJSON(): any { return {}; }
}

/**
 * PerformanceTiming
 */
class PerformanceTiming {
  navigationStart: number = Date.now();
  toJSON(): any { return {}; }
}

/**
 * PerformanceMemory
 */
class PerformanceMemory {
  jsHeapSizeLimit: number = 0;
  totalJSHeapSize: number = 0;
  usedJSHeapSize: number = 0;
}

/**
 * PerformanceEntry
 */
class PerformanceEntry {
  name: string = '';
  entryType: string = '';
  startTime: number = 0;
  duration: number = 0;
}

/**
 * CustomElementRegistry
 */
class CustomElementRegistry {
  define(name: string, constructor: CustomElementConstructor, options?: ElementDefinitionOptions): void {
    // No-op — custom elements not supported in native
  }

  get(name: string): CustomElementConstructor | undefined {
    return undefined;
  }

  whenDefined(name: string): Promise<CustomElementConstructor> {
    return Promise.reject(new Error('Custom element not defined'));
  }

  upgrade(root: Node): void {}
}

/**
 * Storage
 */
class Storage {
  private data: Map<string, string> = new Map();
  get length(): number { return this.data.size; }
  key(index: number): string | null { return Array.from(this.data.keys())[index] ?? null; }
  getItem(key: string): string | null { return this.data.get(key) ?? null; }
  setItem(key: string, value: string): void { this.data.set(key, value); }
  removeItem(key: string): void { this.data.delete(key); }
  clear(): void { this.data.clear(); }
}

/**
 * Console
 */
const originalConsole = globalThis.console;

class Console {
  log(...args: any[]): void { originalConsole.log('[AngNative]', ...args); }
  warn(...args: any[]): void { originalConsole.warn('[AngNative]', ...args); }
  error(...args: any[]): void { originalConsole.error('[AngNative]', ...args); }
  info(...args: any[]): void { originalConsole.info('[AngNative]', ...args); }
  debug(...args: any[]): void { originalConsole.debug('[AngNative]', ...args); }
  table(tabularData: any, properties?: string[]): void {}
  trace(...args: any[]): void {}
  group(...args: any[]): void {}
  groupCollapsed(...args: any[]): void {}
  groupEnd(): void {}
  time(label: string): void {}
  timeEnd(label: string): void {}
  timeLog(label: string, ...args: any[]): void {}
  assert(condition: boolean, ...args: any[]): void {}
  count(label?: string): void {}
  countReset(label?: string): void {}
  dir(obj: any, options?: any): void {}
  dirxml(...args: any[]): void {}
}

/**
 * HTMLCollection
 */
class HTMLCollection {
  private items: Element[];
  constructor(items: Element[]) { this.items = items; }
  get length(): number { return this.items.length; }
  item(index: number): Element | null { return this.items[index] ?? null; }
  namedItem(name: string): Element | null { return null; }
  [Symbol.iterator](): Iterator<Element> { return this.items[Symbol.iterator](); }
  [index: number]: Element;
}

/**
 * NodeList
 */
class NodeList {
  private items: Node[];
  constructor(items: Node[]) { this.items = items; }
  get length(): number { return this.items.length; }
  item(index: number): Node | null { return this.items[index] ?? null; }
  forEach(callback: (value: Node, key: number, parent: NodeList) => void): void {
    this.items.forEach((item, idx) => callback(item, idx, this));
  }
  [Symbol.iterator](): Iterator<Node> { return this.items[Symbol.iterator](); }
  [index: number]: Node;
}

/**
 * DocumentType
 */
class DocumentType {
  name: string = 'html';
  publicId: string = '';
  systemId: string = '';
}

/**
 * MediaCapabilities
 */
class MediaCapabilities {
  decodingInfo(config: any): Promise<any> {
    return Promise.resolve({ supported: true, smooth: true, powerEfficient: true, keySystemAccess: null });
  }
  encodingInfo(config: any): Promise<any> {
    return Promise.resolve({ supported: true, smooth: true, powerEfficient: true });
  }
}

/**
 * StorageManager
 */
class StorageManager {
  estimate(): Promise<StorageEstimate> {
    return Promise.resolve({ quota: 100000000, usage: 0 });
  }
  persist(): Promise<boolean> { return Promise.resolve(true); }
  persisted(): Promise<boolean> { return Promise.resolve(true); }
}

/**
 * Permissions
 */
class Permissions {
  query(permissionDesc: any): Promise<any> {
    return Promise.resolve({ 
      state: 'granted', 
      onchange: null,
      name: 'unknown',
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true
    });
  }
}

/**
 * ServiceWorkerContainer
 */
class ServiceWorkerContainer {
  controller: ServiceWorker | null = null;
  get ready(): Promise<ServiceWorkerRegistration> {
    return Promise.reject(new Error('Not supported'));
  }
  register(): Promise<ServiceWorkerRegistration> { return Promise.reject(new Error('Not supported')); }
  addEventListener(): void {}
  removeEventListener(): void {}
  dispatchEvent(): boolean { return true; }
}

/**
 * Clipboard
 */
class Clipboard {
  read(): Promise<any[]> { return Promise.resolve([]); }
  write(data: any): Promise<void> { return Promise.resolve(); }
  readText(): Promise<string> { return Promise.resolve(''); }
  writeText(data: string): Promise<void> { return Promise.resolve(); }
}

/**
 * CredentialsContainer
 */
class CredentialsContainer {
  create(): Promise<Credential> { return Promise.reject(new Error('Not supported')); }
  store(): Promise<void> { return Promise.resolve(); }
  get(): Promise<Credential | null> { return Promise.resolve(null); }
  preventSilentAccess(): Promise<void> { return Promise.resolve(); }
}

/**
 * LockManager
 */
class LockManager {
  request(): Promise<Lock> { return Promise.reject(new Error('Not supported')); }
}

/**
 * WakeLock
 */
class WakeLock {
  request(): Promise<WakeLockSentinel> { return Promise.reject(new Error('Not supported')); }
}

/**
 * NetworkInformation
 */
class NetworkInformation {
  downlink: number = 10;
  effectiveType: string = '4g';
  rtt: number = 50;
  saveData: boolean = false;
  type: string = 'wifi';
  addEventListener(): void {}
  removeEventListener(): void {}
  dispatchEvent(): boolean { return true; }
}

/**
 * Response
 */
class Response {
  ok: boolean = true;
  status: number = 200;
  statusText: string = 'OK';
  headers: Headers = new Headers();
  url: string = '';
  type: ResponseType = 'default';
  redirected: boolean = false;
  body: ReadableStream | null = null;
  bodyUsed: boolean = false;

  constructor(body?: BodyInit | null, init?: ResponseInit) {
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

  async text(): Promise<string> {
    return 'Mock response body';
  }

  async json(): Promise<any> {
    return {};
  }

  async blob(): Promise<Blob> {
    return new Blob();
  }

  async arrayBuffer(): Promise<ArrayBuffer> {
    return new ArrayBuffer(0);
  }

  async formData(): Promise<FormData> {
    return new FormData();
  }

  clone(): Response {
    return new Response();
  }
}

/**
 * Headers
 */
class Headers {
  private map: Map<string, string> = new Map();
  append(name: string, value: string): void { this.map.set(name.toLowerCase(), value); }
  delete(name: string): void { this.map.delete(name.toLowerCase()); }
  get(name: string): string | null { return this.map.get(name.toLowerCase()) ?? null; }
  has(name: string): boolean { return this.map.has(name.toLowerCase()); }
  set(name: string, value: string): void { this.map.set(name.toLowerCase(), value); }
  forEach(callback: (value: string, key: string, parent: Headers) => void): void {
    this.map.forEach((v, k) => callback(v, k, this));
  }
  keys(): Iterator<string> { return this.map.keys(); }
  values(): Iterator<string> { return this.map.values(); }
  entries(): Iterator<[string, string]> { return this.map.entries(); }
  [Symbol.iterator](): Iterator<[string, string]> { return this.map.entries(); }
}

/**
 * Blob
 */
class Blob {
  size: number = 0;
  type: string = '';
  slice(): Blob { return new Blob(); }
  stream(): ReadableStream { return new ReadableStream(); }
  text(): Promise<string> { return Promise.resolve(''); }
  arrayBuffer(): Promise<ArrayBuffer> { return Promise.resolve(new ArrayBuffer(0)); }
}

/**
 * FormData
 */
class FormData {
  append(): void {}
  delete(): void {}
  get(): FormDataEntryValue | null { return null; }
  getAll(): FormDataEntryValue[] { return []; }
  has(): boolean { return false; }
  set(): void {}
  forEach(): void {}
  keys(): Iterator<string> { return [][Symbol.iterator](); }
  values(): Iterator<FormDataEntryValue> { return [][Symbol.iterator](); }
  entries(): Iterator<[string, FormDataEntryValue]> { return [][Symbol.iterator](); }
  [Symbol.iterator](): Iterator<[string, FormDataEntryValue]> { return [][Symbol.iterator](); }
}

/**
 * ReadableStream
 */
class ReadableStream {
  constructor(init?: { start(controller: any): void }) {
    if (init?.start) init.start({ enqueue: () => {}, close: () => {} });
  }
  getReader(): ReadableStreamDefaultReader { return new ReadableStreamDefaultReader(); }
  pipeThrough(): ReadableStream { return new ReadableStream(); }
  pipeTo(): Promise<void> { return Promise.resolve(); }
  cancel(): Promise<void> { return Promise.resolve(); }
  tee(): [ReadableStream, ReadableStream] { return [new ReadableStream(), new ReadableStream()]; }
}

/**
 * ReadableStreamDefaultReader
 */
class ReadableStreamDefaultReader {
  read(): Promise<ReadableStreamReadResult<any>> { return Promise.resolve({ done: true, value: undefined }); }
  releaseLock(): void {}
  closed: Promise<void> = Promise.resolve();
}

/**
 * Crypto
 */
class Crypto {
  subtle: SubtleCrypto = new SubtleCrypto();
  getRandomValues<T extends ArrayBufferView | null>(array: T): T {
    if (array) {
      const view = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
      for (let i = 0; i < view.length; i++) view[i] = Math.floor(Math.random() * 256);
    }
    return array;
  }
  randomUUID(): string {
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
  encrypt(): Promise<ArrayBuffer> { return Promise.resolve(new ArrayBuffer(0)); }
  decrypt(): Promise<ArrayBuffer> { return Promise.resolve(new ArrayBuffer(0)); }
  sign(): Promise<ArrayBuffer> { return Promise.resolve(new ArrayBuffer(0)); }
  verify(): Promise<boolean> { return Promise.resolve(true); }
  digest(): Promise<ArrayBuffer> { return Promise.resolve(new ArrayBuffer(0)); }
  generateKey(): Promise<CryptoKey> { return Promise.resolve({} as CryptoKey); }
  deriveKey(): Promise<CryptoKey> { return Promise.resolve({} as CryptoKey); }
  deriveBits(): Promise<ArrayBuffer> { return Promise.resolve(new ArrayBuffer(0)); }
  importKey(): Promise<CryptoKey> { return Promise.resolve({} as CryptoKey); }
  exportKey(): Promise<ArrayBuffer> { return Promise.resolve(new ArrayBuffer(0)); }
  wrapKey(): Promise<ArrayBuffer> { return Promise.resolve(new ArrayBuffer(0)); }
  unwrapKey(): Promise<CryptoKey> { return Promise.resolve({} as CryptoKey); }
}

/**
 * Initialize the global DOM shim
 */
function installDomShim(): void {
  const g = globalThis as any;
  
  // Core constructors
  g.Node = Node;
  g.Element = Element;
  g.HTMLElement = HTMLElement;
  g.HTMLDivElement = HTMLDivElement;
  g.HTMLSpanElement = HTMLSpanElement;
  g.HTMLButtonElement = HTMLButtonElement;
  g.HTMLInputElement = HTMLInputElement;
  g.HTMLImageElement = HTMLImageElement;
  g.HTMLAnchorElement = HTMLAnchorElement;
  g.HTMLFormElement = HTMLFormElement;
  g.HTMLSelectElement = HTMLSelectElement;
  g.HTMLTextAreaElement = HTMLTextAreaElement;
  g.HTMLCanvasElement = HTMLCanvasElement;
  g.HTMLVideoElement = HTMLVideoElement;
  g.HTMLAudioElement = HTMLAudioElement;
  g.HTMLScriptElement = HTMLScriptElement;
  g.HTMLStyleElement = HTMLStyleElement;
  g.HTMLScriptElement = HTMLScriptElement;
  g.HTMLLinkElement = HTMLLinkElement;
  g.HTMLMetaElement = HTMLMetaElement;
  g.HTMLTitleElement = HTMLTitleElement;
  g.HTMLHeadElement = HTMLHeadElement;
  g.HTMLBodyElement = HTMLBodyElement;
  g.HTMLHtmlElement = HTMLHtmlElement;
  g.HTMLParagraphElement = HTMLParagraphElement;
  g.HTMLHeadingElement = HTMLHeadingElement;
  g.HTMLUListElement = HTMLUListElement;
  g.HTMLOListElement = HTMLOListElement;
  g.HTMLLIElement = HTMLLIElement;
  g.HTMLLabelElement = HTMLLabelElement;
  g.HTMLFieldSetElement = HTMLFieldSetElement;
  g.HTMLLegendElement = HTMLLegendElement;
  g.HTMLOptionElement = HTMLOptionElement;
  g.HTMLOptGroupElement = HTMLOptGroupElement;
  g.HTMLTableElement = HTMLTableElement;
  g.HTMLTableRowElement = HTMLTableRowElement;
  g.HTMLTableCellElement = HTMLTableCellElement;
  g.HTMLTableSectionElement = HTMLTableSectionElement;
  g.HTMLOListElement = class extends HTMLElement { constructor() { super('ol'); } };
  g.HTMLLIElement = class extends HTMLElement { constructor() { super('li'); } };
  g.HTMLTableElement = class extends HTMLElement { constructor() { super('table'); } };
  g.HTMLTableRowElement = class extends HTMLElement { constructor() { super('tr'); } };
  g.HTMLTableCellElement = class extends HTMLElement { constructor() { super('td'); } };
  g.HTMLTableSectionElement = class extends HTMLElement { constructor() { super('tbody'); } };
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
  g.window = g.document.defaultView = new Window(g.document);
  g.self = g.window;
  g.top = g.window;
  g.parent = g.window;
  g.frames = g.window;
  try { g.navigator = g.window.navigator; } catch { Object.defineProperty(g, 'navigator', { value: g.window.navigator, writable: true, configurable: true }); }
  try { g.screen = g.window.screen; } catch { Object.defineProperty(g, 'screen', { value: g.window.screen, writable: true, configurable: true }); }
  try { g.history = g.window.history; } catch { Object.defineProperty(g, 'history', { value: g.window.history, writable: true, configurable: true }); }
  try { g.location = g.window.location; } catch { Object.defineProperty(g, 'location', { value: g.window.location, writable: true, configurable: true }); }
  try { g.performance = g.window.performance; } catch { Object.defineProperty(g, 'performance', { value: g.window.performance, writable: true, configurable: true }); }
  try { g.console = g.window.console; } catch { Object.defineProperty(g, 'console', { value: g.window.console, writable: true, configurable: true }); }
  try { g.localStorage = g.window.localStorage; } catch { Object.defineProperty(g, 'localStorage', { value: g.window.localStorage, writable: true, configurable: true }); }
  try { g.sessionStorage = g.window.sessionStorage; } catch { Object.defineProperty(g, 'sessionStorage', { value: g.window.sessionStorage, writable: true, configurable: true }); }
  try { g.customElements = g.window.customElements; } catch { Object.defineProperty(g, 'customElements', { value: g.window.customElements, writable: true, configurable: true }); }
  try { g.fetch = g.window.fetch.bind(g.window); } catch { Object.defineProperty(g, 'fetch', { value: g.window.fetch.bind(g.window), writable: true, configurable: true }); }
  try { g.crypto = g.window.crypto; } catch { Object.defineProperty(g, 'crypto', { value: g.window.crypto, writable: true, configurable: true }); }
  try { g.btoa = g.window.btoa.bind(g.window); } catch { Object.defineProperty(g, 'btoa', { value: g.window.btoa.bind(g.window), writable: true, configurable: true }); }
  try { g.atob = g.window.atob.bind(g.window); } catch { Object.defineProperty(g, 'atob', { value: g.window.atob.bind(g.window), writable: true, configurable: true }); }
  try { g.setTimeout = g.window.setTimeout.bind(g.window); } catch { Object.defineProperty(g, 'setTimeout', { value: g.window.setTimeout.bind(g.window), writable: true, configurable: true }); }
  try { g.clearTimeout = g.window.clearTimeout.bind(g.window); } catch { Object.defineProperty(g, 'clearTimeout', { value: g.window.clearTimeout.bind(g.window), writable: true, configurable: true }); }
  try { g.setInterval = g.window.setInterval.bind(g.window); } catch { Object.defineProperty(g, 'setInterval', { value: g.window.setInterval.bind(g.window), writable: true, configurable: true }); }
  try { g.clearInterval = g.window.clearInterval.bind(g.window); } catch { Object.defineProperty(g, 'clearInterval', { value: g.window.clearInterval.bind(g.window), writable: true, configurable: true }); }
  try { g.requestAnimationFrame = g.window.requestAnimationFrame.bind(g.window); } catch { Object.defineProperty(g, 'requestAnimationFrame', { value: g.window.requestAnimationFrame.bind(g.window), writable: true, configurable: true }); }
  try { g.cancelAnimationFrame = g.window.cancelAnimationFrame.bind(g.window); } catch { Object.defineProperty(g, 'cancelAnimationFrame', { value: g.window.cancelAnimationFrame.bind(g.window), writable: true, configurable: true }); }
  try { g.queueMicrotask = g.window.queueMicrotask.bind(g.window); } catch { Object.defineProperty(g, 'queueMicrotask', { value: g.window.queueMicrotask.bind(g.window), writable: true, configurable: true }); }
  try { g.Promise = g.window.Promise; } catch { Object.defineProperty(g, 'Promise', { value: g.window.Promise, writable: true, configurable: true }); }
  try { g.Map = g.window.Map; } catch { Object.defineProperty(g, 'Map', { value: g.window.Map, writable: true, configurable: true }); }
  try { g.Set = g.window.Set; } catch { Object.defineProperty(g, 'Set', { value: g.window.Set, writable: true, configurable: true }); }
  try { g.WeakMap = g.window.WeakMap; } catch { Object.defineProperty(g, 'WeakMap', { value: g.window.WeakMap, writable: true, configurable: true }); }
  try { g.WeakSet = g.window.WeakSet; } catch { Object.defineProperty(g, 'WeakSet', { value: g.window.WeakSet, writable: true, configurable: true }); }
  try { g.Symbol = g.window.Symbol; } catch { Object.defineProperty(g, 'Symbol', { value: g.window.Symbol, writable: true, configurable: true }); }
  try { g.JSON = g.window.JSON; } catch { Object.defineProperty(g, 'JSON', { value: g.window.JSON, writable: true, configurable: true }); }
  try { g.Math = g.window.Math; } catch { Object.defineProperty(g, 'Math', { value: g.window.Math, writable: true, configurable: true }); }
  try { g.Date = g.window.Date; } catch { Object.defineProperty(g, 'Date', { value: g.window.Date, writable: true, configurable: true }); }
  try { g.RegExp = g.window.RegExp; } catch { Object.defineProperty(g, 'RegExp', { value: g.window.RegExp, writable: true, configurable: true }); }
  try { g.Error = g.window.Error; } catch { Object.defineProperty(g, 'Error', { value: g.window.Error, writable: true, configurable: true }); }
  try { g.TypeError = g.window.TypeError; } catch { Object.defineProperty(g, 'TypeError', { value: g.window.TypeError, writable: true, configurable: true }); }
  try { g.ReferenceError = g.window.ReferenceError; } catch { Object.defineProperty(g, 'ReferenceError', { value: g.window.ReferenceError, writable: true, configurable: true }); }
  try { g.RangeError = g.window.RangeError; } catch { Object.defineProperty(g, 'RangeError', { value: g.window.RangeError, writable: true, configurable: true }); }
  try { g.SyntaxError = g.window.SyntaxError; } catch { Object.defineProperty(g, 'SyntaxError', { value: g.window.SyntaxError, writable: true, configurable: true }); }
  try { g.URIError = g.window.URIError; } catch { Object.defineProperty(g, 'URIError', { value: g.window.URIError, writable: true, configurable: true }); }
  try { g.eval = g.window.eval; } catch { Object.defineProperty(g, 'eval', { value: g.window.eval, writable: true, configurable: true }); }
  try { g.parseInt = g.window.parseInt; } catch { Object.defineProperty(g, 'parseInt', { value: g.window.parseInt, writable: true, configurable: true }); }
  try { g.parseFloat = g.window.parseFloat; } catch { Object.defineProperty(g, 'parseFloat', { value: g.window.parseFloat, writable: true, configurable: true }); }
  try { g.isNaN = g.window.isNaN; } catch { Object.defineProperty(g, 'isNaN', { value: g.window.isNaN, writable: true, configurable: true }); }
  try { g.isFinite = g.window.isFinite; } catch { Object.defineProperty(g, 'isFinite', { value: g.window.isFinite, writable: true, configurable: true }); }
  try { g.decodeURI = g.window.decodeURI; } catch { Object.defineProperty(g, 'decodeURI', { value: g.window.decodeURI, writable: true, configurable: true }); }
  try { g.decodeURIComponent = g.window.decodeURIComponent; } catch { Object.defineProperty(g, 'decodeURIComponent', { value: g.window.decodeURIComponent, writable: true, configurable: true }); }
  try { g.encodeURI = g.window.encodeURI; } catch { Object.defineProperty(g, 'encodeURI', { value: g.window.encodeURI, writable: true, configurable: true }); }
  try { g.encodeURIComponent = g.window.encodeURIComponent; } catch { Object.defineProperty(g, 'encodeURIComponent', { value: g.window.encodeURIComponent, writable: true, configurable: true }); }
  try { g.Object = g.window.Object; } catch { Object.defineProperty(g, 'Object', { value: g.window.Object, writable: true, configurable: true }); }
  try { g.Array = g.window.Array; } catch { Object.defineProperty(g, 'Array', { value: g.window.Array, writable: true, configurable: true }); }
  try { g.String = g.window.String; } catch { Object.defineProperty(g, 'String', { value: g.window.String, writable: true, configurable: true }); }
  try { g.Number = g.window.Number; } catch { Object.defineProperty(g, 'Number', { value: g.window.Number, writable: true, configurable: true }); }
  try { g.Boolean = g.window.Boolean; } catch { Object.defineProperty(g, 'Boolean', { value: g.window.Boolean, writable: true, configurable: true }); }
  try { g.Function = g.window.Function; } catch { Object.defineProperty(g, 'Function', { value: g.window.Function, writable: true, configurable: true }); }
  try { g.ArrayBuffer = g.window.ArrayBuffer; } catch { Object.defineProperty(g, 'ArrayBuffer', { value: g.window.ArrayBuffer, writable: true, configurable: true }); }
  try { g.DataView = g.window.DataView; } catch { Object.defineProperty(g, 'DataView', { value: g.window.DataView, writable: true, configurable: true }); }
  try { g.Int8Array = g.window.Int8Array; } catch { Object.defineProperty(g, 'Int8Array', { value: g.window.Int8Array, writable: true, configurable: true }); }
  try { g.Uint8Array = g.window.Uint8Array; } catch { Object.defineProperty(g, 'Uint8Array', { value: g.window.Uint8Array, writable: true, configurable: true }); }
  try { g.Uint8ClampedArray = g.window.Uint8ClampedArray; } catch { Object.defineProperty(g, 'Uint8ClampedArray', { value: g.window.Uint8ClampedArray, writable: true, configurable: true }); }
  try { g.Int16Array = g.window.Int16Array; } catch { Object.defineProperty(g, 'Int16Array', { value: g.window.Int16Array, writable: true, configurable: true }); }
  try { g.Uint16Array = g.window.Uint16Array; } catch { Object.defineProperty(g, 'Uint16Array', { value: g.window.Uint16Array, writable: true, configurable: true }); }
  try { g.Int32Array = g.window.Int32Array; } catch { Object.defineProperty(g, 'Int32Array', { value: g.window.Int32Array, writable: true, configurable: true }); }
  try { g.Uint32Array = g.window.Uint32Array; } catch { Object.defineProperty(g, 'Uint32Array', { value: g.window.Uint32Array, writable: true, configurable: true }); }
  try { g.Float32Array = g.window.Float32Array; } catch { Object.defineProperty(g, 'Float32Array', { value: g.window.Float32Array, writable: true, configurable: true }); }
  try { g.Float64Array = g.window.Float64Array; } catch { Object.defineProperty(g, 'Float64Array', { value: g.window.Float64Array, writable: true, configurable: true }); }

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
  g.HTMLElement.prototype.focus = function() {};
  g.HTMLElement.prototype.blur = function() {};
  g.HTMLElement.prototype.click = function() {
    const event = { type: 'click', target: this, currentTarget: this };
    const nodeId = getNodeId(this);
    if (nodeId !== undefined) {
      dispatchEvent(nodeId, 'click', event);
    }
  };

  // MutationObserver (minimal)
  g.MutationObserver = class MutationObserver {
    constructor(callback: MutationCallback) {}
    observe() {}
    disconnect() {}
    takeRecords(): MutationRecord[] { return []; }
  };

  // IntersectionObserver (minimal)
  g.IntersectionObserver = class IntersectionObserver {
    constructor() {}
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords(): IntersectionObserverEntry[] { return []; }
  };

  // ResizeObserver (minimal)
  g.ResizeObserver = class ResizeObserver {
    constructor() {}
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  console.log('[AngNative] DOM shim installed');
}

// Auto-install when evaluated
installDomShim();

export {};