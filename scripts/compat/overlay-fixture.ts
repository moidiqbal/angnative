import type { AngNativeRenderer } from '../../packages/core/dist/renderer';
class NativeDomNode {
  _raw: any;
  _doc: FakeDocument;

  constructor(raw: any, doc: FakeDocument) {
    this._raw = raw;
    this._doc = doc;
  }

  get nodeType() { return this._raw.nodeType; }
  get nodeName() { return String(this._raw.tag ?? '').toUpperCase(); }
  get tagName() { return this.nodeName; }
  get ownerDocument() { return this._doc; }

  // Keep NativeElement's numeric node id visible to AngNativeRenderer's
  // `asElement` fallback (`'id' in node` -> registry.get(node.id)). DOM id
  // assignments from CDK are stored in the NativeElement's attr:id property.
  get id() { return this._raw.id; }
  set id(value: string) { this._raw.setAttribute('id', String(value)); }

  get parentNode() {
    const parentId = this._raw.parentId;
    if (parentId === null || parentId === undefined) return null;
    const registry = this._doc.registry;
    return registry.has(parentId) ? this._doc.wrap(registry.get(parentId)) : null;
  }

  get parentElement() {
    const parent = this.parentNode;
    return parent && parent.nodeType === 1 ? parent : null;
  }

  get childNodes() {
    const registry = this._doc.registry;
    return this._raw.children
      .filter((childId: number) => registry.has(childId))
      .map((childId: number) => this._doc.wrap(registry.get(childId)));
  }

  get children() {
    return this.childNodes.filter((child: NativeDomNode) => child.nodeType === 1);
  }

  get firstChild() { return this.childNodes[0] ?? null; }

  get nextSibling() {
    const parent = this.parentNode;
    if (!parent) return null;
    const parentRaw = this._doc.unwrap(parent);
    const index = parentRaw.children.indexOf(this._raw.id);
    if (index < 0 || index === parentRaw.children.length - 1) return null;
    const nextId = parentRaw.children[index + 1];
    const registry = this._doc.registry;
    return registry.has(nextId) ? this._doc.wrap(registry.get(nextId)) : null;
  }

  get style() { return this._raw.style; }
  get className() { return this._raw.className; }
  set className(value: string) { this._raw.className = value; }
  get classList() { return this._raw.classList; }

  get textContent() { return this._raw.textContent; }
  set textContent(value: string) { this._raw.setTextContent(value); }

  get clientWidth() {
    return this === this._doc.documentElement
      ? this._doc.viewportWidth
      : this.getBoundingClientRect().width;
  }
  get clientHeight() {
    return this === this._doc.documentElement
      ? this._doc.viewportHeight
      : this.getBoundingClientRect().height;
  }
  get scrollTop() { return 0; }
  get scrollLeft() { return 0; }
  get scrollWidth() { return this.getBoundingClientRect().width; }
  get scrollHeight() { return this.getBoundingClientRect().height; }

  getAttribute(name: string) { return this._raw.getAttribute(name); }
  hasAttribute(name: string) { return this._raw.hasAttribute(name); }
  setAttribute(name: string, value: string) { this._raw.setAttribute(name, String(value)); }
  removeAttribute(name: string) { this._raw.removeAttribute(name); }

  appendChild(child: any) {
    const wrapped = this._doc.wrap(child);
    this._doc.renderer.appendChild(this._raw, wrapped._raw);
    return wrapped;
  }

  insertBefore(newChild: any, refChild: any) {
    const wrapped = this._doc.wrap(newChild);
    if (!refChild) return this.appendChild(wrapped);
    this._doc.renderer.insertBefore(this._raw, wrapped._raw, this._doc.unwrap(refChild));
    return wrapped;
  }

  removeChild(child: any) {
    const wrapped = this._doc.wrap(child);
    this._doc.renderer.removeChild(this._raw, wrapped._raw);
    return wrapped;
  }

  replaceChild(newChild: any, oldChild: any) {
    const wrappedOld = this._doc.wrap(oldChild);
    this.insertBefore(newChild, wrappedOld);
    this.removeChild(wrappedOld);
    return wrappedOld;
  }

  remove() {
    const parent = this.parentNode;
    if (parent) parent.removeChild(this);
  }

  after(node: any) {
    const parent = this.parentNode;
    if (!parent) throw new Error('Cannot insert after a detached node');
    parent.insertBefore(node, this.nextSibling);
  }

  contains(other: any) {
    const registry = this._doc.registry;
    let raw = this._doc.unwrap(other);
    while (raw) {
      if (raw === this._raw) return true;
      if (raw.parentId === null || raw.parentId === undefined) return false;
      raw = registry.has(raw.parentId) ? registry.get(raw.parentId) : null;
    }
    return false;
  }

  getBoundingClientRect() { return this._raw.getBoundingClientRect(); }

  querySelectorAll(selector: string) {
    return this._raw.querySelectorAll(selector).map((node: any) => this._doc.wrap(node));
  }

  querySelector(selector: string) {
    const match = this._raw.querySelector(selector);
    return match ? this._doc.wrap(match) : null;
  }
}

export class FakeDocument {
  renderer: any;
  viewportWidth: number;
  viewportHeight: number;
  cache: WeakMap<object, NativeDomNode>;
  documentElement: NativeDomNode;
  head: NativeDomNode;
  body: NativeDomNode;
  defaultView: any;
  fullscreenEnabled = false;

  constructor(renderer: any, viewportWidth = 1024, viewportHeight = 768) {
    this.renderer = renderer;
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    this.cache = new WeakMap();
    this.documentElement = this.createElement('html');
    this.head = this.createElement('head');
    this.body = this.createElement('body');
    renderer.appendChild(this.unwrap(this.documentElement), this.unwrap(this.head));
    renderer.appendChild(this.unwrap(this.documentElement), this.unwrap(this.body));
    this.defaultView = {
      innerWidth: viewportWidth,
      innerHeight: viewportHeight,
      scrollX: 0,
      scrollY: 0,
      scrollTo() {},
    };
  }

  get registry() { return this.renderer.getRegistry(); }

  unwrap(value: any) {
    return value instanceof NativeDomNode ? value._raw : value;
  }

  wrap(raw: any) {
    if (!raw) return raw;
    if (raw instanceof NativeDomNode) return raw;
    let wrapped = this.cache.get(raw);
    if (!wrapped) {
      wrapped = new NativeDomNode(raw, this);
      this.cache.set(raw, wrapped);
    }
    return wrapped;
  }

  createElement(tag: string) { return this.wrap(this.renderer.createElement(tag)); }
  createComment(value: string) { return this.wrap(this.renderer.createComment(value)); }
  createTextNode(value: string) { return this.wrap(this.renderer.createText(value)); }

  querySelectorAll(selector: string) {
    if (selector.includes(',') || selector.includes('[')) return [];
    return this.documentElement.querySelectorAll(selector);
  }

  querySelector(selector: string) {
    return this.querySelectorAll(selector)[0] ?? null;
  }
}

export class AfterRenderSchedulerDouble {
  executing = false;
  sequences = new Set<any>();
  deferred = new Set<any>();

  register(sequence: any) {
    if (this.executing) this.deferred.add(sequence);
    else this.sequences.add(sequence);
  }

  unregister(sequence: any) {
    if (this.executing && this.sequences.has(sequence)) {
      sequence.erroredOrDestroyed = true;
      sequence.pipelinedValue = undefined;
      sequence.once = true;
    } else {
      this.sequences.delete(sequence);
      this.deferred.delete(sequence);
    }
  }

  execute() {
    this.executing = true;
    for (const phase of [0, 1, 2, 3]) {
      for (const sequence of [...this.sequences]) {
        const hook = sequence.hooks?.[phase];
        if (sequence.erroredOrDestroyed || !hook) continue;
        try {
          sequence.pipelinedValue = hook(sequence.pipelinedValue);
        } catch (error) {
          sequence.erroredOrDestroyed = true;
          this.executing = false;
          throw error;
        }
      }
    }
    this.executing = false;

    for (const sequence of [...this.sequences]) {
      sequence.afterRun?.();
      if (sequence.once) {
        this.sequences.delete(sequence);
        sequence.destroy?.();
      }
    }
    for (const sequence of this.deferred) this.sequences.add(sequence);
    this.deferred.clear();
  }
}
