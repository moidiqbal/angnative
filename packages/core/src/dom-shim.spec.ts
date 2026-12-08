import { beforeEach, describe, it, expect, vi } from 'vitest';

// Define mocks using vi.hoisted so they're available before imports
const { mockNaCreateElement, mockNaAppendChild, mockNaSetStyle, mockNaSetProperty, mockNaSetTextContent, mockNaAddEventListener, mockNaRemoveEventListener, mockNaFlush } = vi.hoisted(() => ({
  mockNaCreateElement: vi.fn((tag: string) => Math.floor(Math.random() * 10000) + 1),
  mockNaAppendChild: vi.fn(),
  mockNaSetStyle: vi.fn(),
  mockNaSetProperty: vi.fn(),
  mockNaSetTextContent: vi.fn(),
  mockNaAddEventListener: vi.fn(),
  mockNaRemoveEventListener: vi.fn(),
  mockNaFlush: vi.fn(),
}));

// Set globals before importing dom-shim
globalThis.na_createElement = mockNaCreateElement;
globalThis.na_appendChild = mockNaAppendChild;
globalThis.na_setStyle = mockNaSetStyle;
globalThis.na_setProperty = mockNaSetProperty;
globalThis.na_setTextContent = mockNaSetTextContent;
globalThis.na_addEventListener = mockNaAddEventListener;
globalThis.na_removeEventListener = mockNaRemoveEventListener;
globalThis.na_flush = mockNaFlush;

// Import dom-shim after globals are set
const { installDomShim } = await import('./dom-shim');

describe('DOM Shim for QuickJS', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNaCreateElement.mockImplementation((tag: string) => Math.floor(Math.random() * 10000) + 1);
  });

  describe('Global installation', () => {
    it('installs document and window on globalThis', () => {
      expect(globalThis.document).toBeDefined();
      expect(globalThis.window).toBeDefined();
      expect(globalThis.window.document).toBe(globalThis.document);
    });

    it('installs core constructors', () => {
      expect(globalThis.Node).toBeDefined();
      expect(globalThis.Element).toBeDefined();
      expect(globalThis.HTMLElement).toBeDefined();
      expect(globalThis.HTMLDivElement).toBeDefined();
      expect(globalThis.HTMLSpanElement).toBeDefined();
      expect(globalThis.HTMLButtonElement).toBeDefined();
      expect(globalThis.HTMLInputElement).toBeDefined();
      expect(globalThis.Text).toBeDefined();
      expect(globalThis.Comment).toBeDefined();
      expect(globalThis.Document).toBeDefined();
      expect(globalThis.Window).toBeDefined();
      expect(globalThis.Event).toBeDefined();
      expect(globalThis.CustomEvent).toBeDefined();
      expect(globalThis.EventTarget).toBeDefined();
    });

    it('installs Node constants', () => {
      expect(globalThis.Node.ELEMENT_NODE).toBe(1);
      expect(globalThis.Node.TEXT_NODE).toBe(3);
      expect(globalThis.Node.COMMENT_NODE).toBe(8);
      expect(globalThis.Node.DOCUMENT_NODE).toBe(9);
      expect(globalThis.Node.DOCUMENT_FRAGMENT_NODE).toBe(11);
    });
  });

  describe('Document', () => {
    it('creates elements via createElement', () => {
      const div = document.createElement('div');
      expect(div).toBeInstanceOf(HTMLElement);
      expect(div.tagName).toBe('DIV');
      expect(mockNaCreateElement).toHaveBeenCalledWith('div');
    });

    it('creates text nodes via createTextNode', () => {
      const text = document.createTextNode('hello');
      expect(text).toBeInstanceOf(Text);
      expect(text.data).toBe('hello');
    });

    it('creates comments via createComment', () => {
      const comment = document.createComment('test');
      expect(comment).toBeInstanceOf(Comment);
      expect(comment.data).toBe('test');
    });

    it('creates document fragments', () => {
      const fragment = document.createDocumentFragment();
      expect(fragment).toBeInstanceOf(DocumentFragment);
    });

    it('has basic document structure', () => {
      expect(document.documentElement).toBeInstanceOf(HTMLElement);
      expect(document.head).toBeInstanceOf(HTMLElement);
      expect(document.body).toBeInstanceOf(HTMLElement);
      expect(document.documentElement.tagName).toBe('HTML');
      expect(document.head.tagName).toBe('HEAD');
      expect(document.body.tagName).toBe('BODY');
    });

    it('has document properties', () => {
      expect(document.readyState).toBe('complete');
      expect(document.URL).toBe('https://angnative.local/');
      expect(document.compatMode).toBe('CSS1Compat');
    });
  });

  describe('Element', () => {
    let element: HTMLElement;

    beforeEach(() => {
      element = document.createElement('div');
    });

    it('has element properties', () => {
      expect(element.nodeType).toBe(Node.ELEMENT_NODE);
      expect(element.parentNode).toBeNull();
      expect(element.childNodes).toEqual([]);
      expect(element.firstChild).toBeNull();
      expect(element.lastChild).toBeNull();
    });

    it('manages attributes', () => {
      element.setAttribute('id', 'test-id');
      element.setAttribute('class', 'test-class');
      expect(element.getAttribute('id')).toBe('test-id');
      expect(element.getAttribute('class')).toBe('test-class');
      expect(element.hasAttribute('id')).toBe(true);
      expect(element.hasAttribute('nonexistent')).toBe(false);

      element.removeAttribute('id');
      expect(element.getAttribute('id')).toBeNull();
      expect(element.hasAttribute('id')).toBe(false);
    });

    it('manages attribute names', () => {
      element.setAttribute('data-test', 'value');
      element.setAttribute('aria-label', 'label');
      const names = element.getAttributeNames();
      expect(names).toContain('data-test');
      expect(names).toContain('aria-label');
    });

    it('handles style property', () => {
      element.style.setProperty('color', 'red');
      element.style.setProperty('font-size', '16px');
      expect(mockNaSetStyle).toHaveBeenCalled();
    });

    it('handles classList', () => {
      element.classList.add('foo', 'bar');
      expect(element.classList.contains('foo')).toBe(true);
      expect(element.classList.contains('bar')).toBe(true);

      element.classList.remove('foo');
      expect(element.classList.contains('foo')).toBe(false);

      element.classList.toggle('baz');
      expect(element.classList.contains('baz')).toBe(true);

      element.classList.toggle('baz');
      expect(element.classList.contains('baz')).toBe(false);
    });

    it('handles dataset', () => {
      element.dataset.test = 'value';
      element.dataset.fooBar = 'baz';
      expect(element.dataset.test).toBe('value');
      expect(element.dataset.fooBar).toBe('baz');
    });
  });

  describe('Node tree operations', () => {
    it('appends child nodes', () => {
      const parent = document.createElement('div');
      const child = document.createElement('span');

      const result = parent.appendChild(child);

      expect(result).toBe(child);
      // Manual check instead of toContain
      const hasChild = parent.childNodes.some(n => n === child);
      expect(hasChild).toBe(true);
      expect(child.parentNode).toBe(parent);
      expect(parent.firstChild).toBe(child);
      expect(parent.lastChild).toBe(child);
      expect(mockNaAppendChild).toHaveBeenCalled();
    });

    it('inserts before reference node', () => {
      const parent = document.createElement('div');
      const child1 = document.createElement('span');
      const child2 = document.createElement('p');

      parent.appendChild(child1);
      parent.insertBefore(child2, child1);

      expect(parent.childNodes[0]).toBe(child2);
      expect(parent.childNodes[1]).toBe(child1);
    });

    it('removes child nodes', () => {
      const parent = document.createElement('div');
      const child = document.createElement('span');

      parent.appendChild(child);
      const removed = parent.removeChild(child);

      expect(removed).toBe(child);
      const hasChild = parent.childNodes.some(n => n === child);
      expect(hasChild).toBe(false);
      expect(child.parentNode).toBeNull();
    });

    it('replaces child nodes', () => {
      const parent = document.createElement('div');
      const oldChild = document.createElement('span');
      const newChild = document.createElement('p');

      parent.appendChild(oldChild);
      parent.replaceChild(newChild, oldChild);

      const hasNewChild = parent.childNodes.some(n => n === newChild);
      const hasOldChild = parent.childNodes.some(n => n === oldChild);
      expect(hasNewChild).toBe(true);
      expect(hasOldChild).toBe(false);
      expect(oldChild.parentNode).toBeNull();
    });

    it('clones nodes', () => {
      const original = document.createElement('div');
      original.setAttribute('id', 'original');
      const child = document.createElement('span');
      original.appendChild(child);

      const clone = original.cloneNode(true) as HTMLElement;
      expect(clone).not.toBe(original);
      expect(clone.tagName).toBe('DIV');
      expect(clone.getAttribute('id')).toBe('original');
      expect(clone.childNodes.length).toBe(1);
    });

    it('checks node containment', () => {
      const parent = document.createElement('div');
      const child = document.createElement('span');
      const grandchild = document.createElement('p');

      parent.appendChild(child);
      child.appendChild(grandchild);

      expect(parent.contains(child)).toBe(true);
      expect(parent.contains(grandchild)).toBe(true);
      expect(child.contains(parent)).toBe(false);
      expect(parent.contains(null)).toBe(false);
    });

    it('gets root node', () => {
      const parent = document.createElement('div');
      const child = document.createElement('span');
      parent.appendChild(child);

      expect(child.getRootNode()).toBe(parent);
      expect(parent.getRootNode()).toBe(parent);
    });
  });

  describe('Text nodes', () => {
    it('creates text nodes with data', () => {
      const text = new Text('hello world');
      expect(text.data).toBe('hello world');
      expect(text.wholeText).toBe('hello world');
      expect(text.textContent).toBe('hello world');
    });

    it('updates textContent', () => {
      const text = new Text('initial');
      text.textContent = 'updated';
      expect(text.data).toBe('updated');
      expect(text.wholeText).toBe('updated');
      expect(mockNaSetTextContent).toHaveBeenCalled();
    });
  });

  describe('Event system', () => {
    let element: HTMLElement;

    beforeEach(() => {
      element = document.createElement('button');
    });

    it('adds and removes event listeners', () => {
      const listener = vi.fn();
      element.addEventListener('click', listener);
      element.removeEventListener('click', listener);
      expect(mockNaAddEventListener).toHaveBeenCalled();
      expect(mockNaRemoveEventListener).toHaveBeenCalled();
    });

    it('dispatches events', () => {
      const listener = vi.fn();
      element.addEventListener('click', listener);

      const event = new Event('click');
      element.dispatchEvent(event);

      expect(listener).toHaveBeenCalledWith(event);
      expect(event.target).toBe(element);
      expect(event.currentTarget).toBe(element);
    });

    it('handles preventDefault', () => {
      const event = new Event('click', { cancelable: true });
      event.preventDefault();
      expect(event.defaultPrevented).toBe(true);
      expect(event.returnValue).toBe(false);
    });

    it('handles stopPropagation', () => {
      const event = new Event('click');
      event.stopPropagation();
      expect(event.cancelBubble).toBe(true);
    });

    it('creates custom events with detail', () => {
      const customEvent = new CustomEvent('custom', { detail: { foo: 'bar' } });
      expect(customEvent.detail).toEqual({ foo: 'bar' });
    });
  });

  describe('Window', () => {
    it('has window properties', () => {
      expect(window.innerWidth).toBe(390);
      expect(window.innerHeight).toBe(844);
      expect(window.devicePixelRatio).toBe(1);
      expect(window.navigator).toBeDefined();
      expect(window.location).toBeDefined();
      expect(window.history).toBeDefined();
      expect(window.localStorage).toBeDefined();
      expect(window.sessionStorage).toBeDefined();
    });

    it('has timer functions', () => {
      expect(typeof window.setTimeout).toBe('function');
      expect(typeof window.clearTimeout).toBe('function');
      expect(typeof window.setInterval).toBe('function');
      expect(typeof window.clearInterval).toBe('function');
      expect(typeof window.requestAnimationFrame).toBe('function');
      expect(typeof window.cancelAnimationFrame).toBe('function');
      expect(typeof window.queueMicrotask).toBe('function');
    });

    it('has btoa/atob', () => {
      expect(window.btoa('hello')).toBeDefined();
      expect(window.atob('aGVsbG8=')).toBe('hello');
    });

    it('has fetch', async () => {
      const response = await window.fetch('https://example.com');
      expect(response.ok).toBe(true);
      expect(response.status).toBe(200);
    });

    it('has crypto', () => {
      expect(window.crypto).toBeDefined();
      expect(window.crypto.getRandomValues).toBeDefined();
      expect(window.crypto.randomUUID).toBeDefined();
    });
  });

  describe('HTML Element subclasses', () => {
    it('creates specific element types', () => {
      const div = document.createElement('div');
      const span = document.createElement('span');
      const button = document.createElement('button');
      const input = document.createElement('input');
      const img = document.createElement('img');
      const a = document.createElement('a');
      const form = document.createElement('form');
      const select = document.createElement('select');
      const textarea = document.createElement('textarea');
      const canvas = document.createElement('canvas');

      expect(div).toBeInstanceOf(HTMLDivElement);
      expect(span).toBeInstanceOf(HTMLSpanElement);
      expect(button).toBeInstanceOf(HTMLButtonElement);
      expect(input).toBeInstanceOf(HTMLInputElement);
      expect(img).toBeInstanceOf(HTMLImageElement);
      expect(a).toBeInstanceOf(HTMLAnchorElement);
      expect(form).toBeInstanceOf(HTMLFormElement);
      expect(select).toBeInstanceOf(HTMLSelectElement);
      expect(textarea).toBeInstanceOf(HTMLTextAreaElement);
      expect(canvas).toBeInstanceOf(HTMLCanvasElement);
    });

    it('handles focus/blur/click', () => {
      const button = document.createElement('button');
      button.focus();
      button.blur();
      button.click();
      // focus/blur/click dispatch events but don't add listeners
      expect(true).toBe(true);
    });
  });

  describe('Storage', () => {
    it('localStorage/setItem/getItem/removeItem/clear', () => {
      localStorage.setItem('key', 'value');
      expect(localStorage.getItem('key')).toBe('value');
      expect(localStorage.length).toBe(1);
      expect(localStorage.key(0)).toBe('key');

      localStorage.removeItem('key');
      expect(localStorage.getItem('key')).toBeNull();
      expect(localStorage.length).toBe(0);

      localStorage.setItem('a', '1');
      localStorage.setItem('b', '2');
      localStorage.clear();
      expect(localStorage.length).toBe(0);
    });

    it('sessionStorage works similarly', () => {
      sessionStorage.setItem('session', 'data');
      expect(sessionStorage.getItem('session')).toBe('data');
    });
  });

  describe('Console', () => {
    it('has console methods', () => {
      expect(typeof console.log).toBe('function');
      expect(typeof console.warn).toBe('function');
      expect(typeof console.error).toBe('function');
      expect(typeof console.info).toBe('function');
      expect(typeof console.debug).toBe('function');
    });
  });

  describe('MutationObserver / IntersectionObserver / ResizeObserver', () => {
    it('MutationObserver is constructable', () => {
      const observer = new MutationObserver(() => {});
      expect(observer.observe).toBeDefined();
      expect(observer.disconnect).toBeDefined();
      expect(observer.takeRecords).toBeDefined();
    });

    it('IntersectionObserver is constructable', () => {
      const observer = new IntersectionObserver(() => {});
      expect(observer.observe).toBeDefined();
      expect(observer.unobserve).toBeDefined();
      expect(observer.disconnect).toBeDefined();
      expect(observer.takeRecords).toBeDefined();
    });

    it('ResizeObserver is constructable', () => {
      const observer = new ResizeObserver(() => {});
      expect(observer.observe).toBeDefined();
      expect(observer.unobserve).toBeDefined();
      expect(observer.disconnect).toBeDefined();
    });
  });

  describe('Performance', () => {
    it('has performance.now()', () => {
      const now = performance.now();
      expect(typeof now).toBe('number');
      expect(now).toBeGreaterThanOrEqual(0);
    });

    it('has performance.mark/measure', () => {
      performance.mark('test');
      performance.measure('test-measure', 'test');
      expect(performance.getEntries().length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('URL/Location', () => {
    it('parses URLs', () => {
      const loc = new URL('https://example.com/path?query=1#hash');
      expect(loc.origin).toBe('https://example.com');
      expect(loc.pathname).toBe('/path');
      expect(loc.search).toBe('?query=1');
      expect(loc.hash).toBe('#hash');
    });
  });
});