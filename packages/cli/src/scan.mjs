/**
 * scan.mjs — 24-07 migration scanner (first slice).
 *
 * Statically scans TypeScript/JavaScript sources with the TypeScript AST and
 * reports *direct* browser-DOM escape calls used by Angular components:
 *
 *   - `document.<api>(...)` calls and `document.<api>` property accesses
 *     (including `window.document.*` / `globalThis.document.*`),
 *   - `<expr>.nativeElement.<api>(...)` calls and property accesses, plus the
 *     bare `.nativeElement` escape itself.
 *
 * Every finding carries file, line/column, a normalized API name, a risk
 * level (`low` | `medium` | `high`), an adapter-status note and a concrete
 * remediation. The catalog is grounded in the current tree:
 *
 *   - packages/core/src/dom-shim.ts      — global Document facade subset
 *   - packages/core/src/native-dom.ts    — NativeTree query/rect/focus bridges
 *   - packages/core/src/native-element.ts — NativeElement bridged surface
 *   - packages/core/src/renderer.ts     — AngNativeRenderer (Renderer2)
 *
 * Scope limits for this slice (deliberate):
 *   - Syntactic only. No type checking, so any `.nativeElement` property is
 *     treated as ElementRef.nativeElement and aliased locals
 *     (`const el = this.ref.nativeElement; el.focus()`) are not followed.
 *   - Only the global `document` (and window/globalThis/self.document) is
 *     recognized; injected/local aliases such as `this.document` or
 *     `myDocument` are not resolved.
 *
 * CLI:
 *   angnative scan [--json] [--fail-on high|medium|low] [--strict] <path...>
 *
 * Exit codes:
 *   0 — scan completed below the selected threshold
 *   1 — at least one finding met the threshold
 *   2 — bad arguments or no readable input paths
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');

export const SCANNER_VERSION = '0.1.0';

export const DEFAULT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.mts', '.cts',
  '.js', '.jsx', '.mjs', '.cjs',
]);

export const DEFAULT_EXCLUDE_DIRS = new Set([
  'node_modules', 'dist', 'out', 'build', 'target', 'coverage',
  '.git', '.angular', '.pnpm-store', '.turbo',
]);

const WINDOW_ROOTS = new Set(['window', 'globalThis', 'self']);

const RULE_DOCUMENT = 'angnative/compat/document-api';
const RULE_NATIVE_ELEMENT = 'angnative/compat/native-element';
const RULE_NATIVE_ELEMENT_ESCAPE = 'angnative/compat/native-element-escape';

const STATUS_PHRASE = {
  supported: 'has a working adapter in the AngNative runtime',
  partial: 'is only partially adapted to the native runtime',
  noop: 'is an intentional no-op in the native DOM facade',
  unsupported: 'has no native adapter',
  unknown: 'is not covered by the first-slice adapter catalog',
};

/* -------------------------------------------------------------------------- */
/* Adapter catalog                                                            */
/*                                                                            */
/* Each entry: status, risk, adapter (what exists today), remediation.        */
/* Lookup order for a call path such as `style.setProperty`:                  */
/*   1. exact dotted path (`style.setProperty`)                               */
/*   2. first segment (`style`)                                               */
/*   3. `default`                                                             */
/* -------------------------------------------------------------------------- */

const DOCUMENT_RULES = {
  createElement: {
    status: 'supported',
    risk: 'low',
    adapter:
      'The DOM facade implements Document.createElement and allocates a native node through na_createElement (packages/core/src/dom-shim.ts).',
    remediation:
      'Supported by the facade, but in component code prefer Renderer2.createElement so the node is owned by the Angular view tree and flushed in the same command batch.',
  },
  createElementNS: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.createElementNS delegates to createElement in the facade.',
    remediation:
      'Prefer Renderer2.createElement(name, namespace) for namespaced nodes so the renderer tracks them.',
  },
  createTextNode: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.createTextNode is implemented by the facade.',
    remediation:
      'Prefer template interpolation or Renderer2.createText for view-owned text nodes.',
  },
  createComment: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.createComment is implemented by the facade.',
    remediation: 'Prefer Renderer2.createComment so placeholder nodes stay in the view tree.',
  },
  createDocumentFragment: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.createDocumentFragment is implemented by the facade.',
    remediation:
      'Fragments are supported; attach them through Renderer2.appendChild/insertBefore rather than direct fragment manipulation after insertion.',
  },
  createEvent: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.createEvent returns a facade Event instance.',
    remediation:
      'Synthetic events only reach listeners inside the same JS realm. Prefer Renderer2.listen and the platform event adapter for user interaction.',
  },
  createCustomEvent: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.createCustomEvent is implemented by the facade.',
    remediation:
      'Dispatch through the platform event adapter when the event must cross to native views; facade events are realm-local.',
  },
  adoptNode: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.adoptNode reassigns ownerDocument in the facade.',
    remediation: 'No native tree transfer occurs; keep node ownership inside one rendered view.',
  },
  importNode: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.importNode clones via cloneNode in the facade.',
    remediation:
      'Cloned nodes are not automatically attached to the native tree; insert them with Renderer2.',
  },
  getElementById: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'The base shim returns null. When NativeTree is installed (packages/core/src/native-dom.ts), getElementById is patched to a native query limited to a simple "#id" selector.',
    remediation:
      'Prefer a template reference variable (#name) with @ViewChild, or Renderer2.selectRootElement for a managed root. If a global lookup is unavoidable, use a simple #id selector and null-check the result.',
  },
  querySelector: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'The base shim returns null. NativeTree patches querySelector for simple "#id", ".class" or tag selectors only; compound/descendant selectors do not match.',
    remediation:
      'Prefer template refs / @ViewChild. Otherwise scope the query to a component root and use a single id, class or tag selector, with a null fallback.',
  },
  querySelectorAll: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'The base shim returns an empty NodeList. NativeTree patches querySelectorAll for simple "#id", ".class" or tag selectors only.',
    remediation:
      'Prefer @ViewChildren or data-driven *ngFor lists. For imperative lookup use only simple selectors and treat the result as possibly empty.',
  },
  getElementsByTagName: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'The facade returns an empty HTMLCollection; NativeTree does not patch getElementsByTagName.',
    remediation:
      'Use querySelectorAll with a simple tag selector through the platform query adapter, or template refs. Do not rely on live HTMLCollection semantics.',
  },
  getElementsByClassName: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'The facade returns an empty HTMLCollection; NativeTree does not patch getElementsByClassName.',
    remediation:
      'Use querySelectorAll(".class") through the platform query adapter, or @ViewChildren; avoid live collection assumptions.',
  },
  getElementsByName: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'Document.getElementsByName is not implemented by the facade.',
    remediation:
      'Replace name-based lookup with template refs, reactive forms or a simple class/id query through the platform adapter.',
  },
  body: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'The facade exposes a shared body element and the animation/orphan checks treat it as the root, but direct body mutation bypasses the Angular view tree and route cleanup.',
    remediation:
      'Do not append component nodes to document.body. Use the component host, a managed overlay adapter (tracked by 24-05), or Renderer2 with a renderer-managed root.',
  },
  head: {
    status: 'partial',
    risk: 'medium',
    adapter: 'The facade exposes a shared head element; direct style/link injection is not tracked by the component style engine.',
    remediation:
      'Let Angular component styles and the style engine own <style> nodes; for runtime theme links use the platform style adapter.',
  },
  documentElement: {
    status: 'partial',
    risk: 'medium',
    adapter: 'The facade exposes a shared documentElement; direct attribute/style writes bypass the renderer.',
    remediation:
      'Drive root attributes and theme classes through Angular bindings or the platform root adapter instead of document.documentElement.',
  },
  cookie: {
    status: 'unsupported',
    risk: 'high',
    adapter:
      'No cookie jar or cookie bridge exists in the QuickJS/native runtime; Document.cookie is an empty string field.',
    remediation:
      'Do not read or write document.cookie. Store tokens through the platform storage adapter (native secure storage) and attach credentials in the HTTP adapter.',
  },
  write: {
    status: 'noop',
    risk: 'medium',
    adapter: 'Document.write is an intentional no-op in the DOM facade.',
    remediation: 'Remove document.write; create and insert nodes through Renderer2 or template bindings.',
  },
  writeln: {
    status: 'noop',
    risk: 'medium',
    adapter: 'Document.writeln is an intentional no-op in the DOM facade.',
    remediation: 'Remove document.writeln; use Renderer2 or template bindings.',
  },
  open: {
    status: 'noop',
    risk: 'low',
    adapter: 'Document.open returns the same document without clearing it.',
    remediation: 'Remove document.open; it is a legacy page-stream API with no native equivalent.',
  },
  close: {
    status: 'noop',
    risk: 'low',
    adapter: 'Document.close is an intentional no-op in the DOM facade.',
    remediation: 'Remove document.close; it is a legacy page-stream API with no native equivalent.',
  },
  title: {
    status: 'partial',
    risk: 'medium',
    adapter: 'Document.title is a plain field; no host title/navigation-bar bridge is wired by the facade.',
    remediation:
      'Use the Angular Title service backed by a platform title adapter that calls the native navigation/title API.',
  },
  readyState: {
    status: 'supported',
    risk: 'low',
    adapter: 'The facade initializes readyState to "complete"; it is not driven by a real document lifecycle.',
    remediation:
      'Reads are safe for Angular bootstrap paths; do not wait on readystatechange for native view readiness — use the platform bootstrap/rendered callback.',
  },
  URL: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.URL is a static placeholder ("https://angnative.local/") in the facade.',
    remediation: 'Do not use document.URL for routing; use the Angular Router / platform location adapter.',
  },
  documentURI: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.documentURI is a static placeholder in the facade.',
    remediation: 'Use the Router for current location rather than documentURI.',
  },
  baseURI: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.baseURI is a static placeholder in the facade.',
    remediation: 'Configure routing/base href through the Angular Router and platform config.',
  },
  origin: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.origin is a static placeholder in the facade.',
    remediation: 'Do not derive API origins from document.origin; use environment/platform configuration.',
  },
  compatMode: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.compatMode is the static "CSS1Compat" value in the facade.',
    remediation: 'No action needed for framework code; layout differences are handled by the native CSS engine.',
  },
  characterSet: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.characterSet/charset are static "UTF-8" values in the facade.',
    remediation: 'No migration action needed.',
  },
  charset: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.charset is a static "UTF-8" value in the facade.',
    remediation: 'No migration action needed.',
  },
  contentType: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.contentType is the static "text/html" value in the facade.',
    remediation: 'No migration action needed.',
  },
  referrer: {
    status: 'supported',
    risk: 'low',
    adapter: 'Document.referrer is an empty string in the facade.',
    remediation: 'Do not rely on referrer for navigation state; pass route state explicitly.',
  },
  location: {
    status: 'partial',
    risk: 'medium',
    adapter: 'The facade exposes a Location object, but history/navigation are not bridged to native screens.',
    remediation: 'Use the Angular Router and the platform location adapter instead of document.location.',
  },
  defaultView: {
    status: 'partial',
    risk: 'medium',
    adapter: 'Document.defaultView points at the facade Window; the renderer uses it only to detect shim installation.',
    remediation: 'Feature code should not reach through document.defaultView; use injected platform adapters.',
  },
  addEventListener: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'Document inherits the facade EventTarget registry, but document-level listeners only receive synthetic events dispatched inside the JS realm, not native view events.',
    remediation:
      'Listen on a rendered element with Renderer2.listen (and unsubscribe on destroy), or use the platform lifecycle/event adapter for app-level events.',
  },
  removeEventListener: {
    status: 'partial',
    risk: 'medium',
    adapter: 'Document-level removal only affects the realm-local synthetic registry.',
    remediation: 'Pair Renderer2.listen with its returned unsubscribe function instead of manual removal.',
  },
  activeElement: {
    status: 'unsupported',
    risk: 'medium',
    adapter: 'Document.activeElement is not maintained by the facade.',
    remediation:
      'Track focus through the platform focus adapter / a focus directive rather than document.activeElement.',
  },
  execCommand: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'Document.execCommand is not implemented and there is no editing-command bridge.',
    remediation:
      'Replace execCommand (copy/cut/paste/bold/...) with the platform clipboard adapter or explicit state and bindings; rich-text editing goes through the rich-text adapter, not contentEditable + execCommand.',
  },
  default: {
    status: 'unknown',
    risk: 'medium',
    adapter:
      'Not in the first-slice catalog; the facade implements only a subset of Document (see packages/core/src/dom-shim.ts).',
    remediation:
      'Verify the API against dom-shim.ts and the host adapters. If it is missing, route through Renderer2/template refs or add an explicit platform adapter before relying on it.',
  },
};

const NATIVE_ELEMENT_RULES = {
  __escape__: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'ElementRef.nativeElement resolves to the renderer NativeElement (packages/core/src/native-element.ts) on native and a real HTMLElement on web; the raw boundary is not a stable cross-platform API.',
    remediation:
      'Keep the raw element inside a platform-specific adapter. Prefer Renderer2, template bindings and component/directive refs; do not pass nativeElement into shared feature logic.',
  },
  focus: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'NativeElement.focus/blur forward to NativeAccess.focus when a native tree is attached; the base shim focus is a no-op.',
    remediation:
      'Use a focus directive/platform focus adapter backed by NativeAccess.focus and keep the web path guarded; do not rely on synchronous focus side effects.',
  },
  blur: {
    status: 'partial',
    risk: 'medium',
    adapter: 'NativeElement.blur forwards to NativeAccess.focus(false) when attached.',
    remediation: 'Route blur through the same platform focus adapter as focus.',
  },
  getBoundingClientRect: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'NativeElement.getBoundingClientRect reads NativeAccess.rect: dp coordinates relative to the native root from the last layout; returns zeros before the first layout.',
    remediation:
      'Use the layout-measurement adapter and tolerate zero/staleness; avoid forced synchronous layout assumptions from web code.',
  },
  offsetWidth: {
    status: 'partial',
    risk: 'medium',
    adapter: 'offsetWidth is derived from NativeAccess.rect.',
    remediation: 'Use the measurement adapter; values reflect the last native layout pass.',
  },
  offsetHeight: {
    status: 'partial',
    risk: 'medium',
    adapter: 'offsetHeight is derived from NativeAccess.rect.',
    remediation: 'Use the measurement adapter; values reflect the last native layout pass.',
  },
  offsetTop: {
    status: 'partial',
    risk: 'medium',
    adapter: 'No offsetTop bridge is exposed; use rect coordinates from the measurement adapter.',
    remediation: 'Replace offsetTop reads with the measurement adapter rect.',
  },
  offsetLeft: {
    status: 'partial',
    risk: 'medium',
    adapter: 'No offsetLeft bridge is exposed; use rect coordinates from the measurement adapter.',
    remediation: 'Replace offsetLeft reads with the measurement adapter rect.',
  },
  clientWidth: {
    status: 'partial',
    risk: 'medium',
    adapter: 'No clientWidth bridge is exposed; use rect width from the measurement adapter.',
    remediation: 'Use the measurement adapter instead of clientWidth.',
  },
  clientHeight: {
    status: 'partial',
    risk: 'medium',
    adapter: 'No clientHeight bridge is exposed; use rect height from the measurement adapter.',
    remediation: 'Use the measurement adapter instead of clientHeight.',
  },
  scrollWidth: {
    status: 'unsupported',
    risk: 'medium',
    adapter: 'Scroll metrics are not bridged on NativeElement.',
    remediation: 'Use the scroll-view adapter/content-size events instead of scrollWidth.',
  },
  scrollHeight: {
    status: 'unsupported',
    risk: 'medium',
    adapter: 'Scroll metrics are not bridged on NativeElement.',
    remediation: 'Use the scroll-view adapter/content-size events instead of scrollHeight.',
  },
  scrollTop: {
    status: 'unsupported',
    risk: 'medium',
    adapter: 'Scroll position is owned by the native scroll view; direct scrollTop writes are not routed.',
    remediation: 'Use the scroll adapter (scrollTo/position events) instead of scrollTop.',
  },
  scrollLeft: {
    status: 'unsupported',
    risk: 'medium',
    adapter: 'Scroll position is owned by the native scroll view; direct scrollLeft writes are not routed.',
    remediation: 'Use the scroll adapter instead of scrollLeft.',
  },
  querySelector: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'NativeElement.querySelector delegates to NativeAccess.query with simple "#id", ".class" or tag selectors scoped to the node.',
    remediation:
      'Prefer template refs/@ViewChildren. For imperative lookup use only simple selectors and handle null.',
  },
  querySelectorAll: {
    status: 'partial',
    risk: 'medium',
    adapter: 'NativeElement.querySelectorAll delegates to NativeAccess.query with simple selectors.',
    remediation: 'Prefer @ViewChildren or data-driven lists; keep selectors simple.',
  },
  classList: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'NativeElement.classList token changes flow through the className setter to NativeAccess.attribute, but bypass Renderer2 style/class bookkeeping.',
    remediation:
      'Use Renderer2.addClass/removeClass (or [class] bindings) so class changes participate in the renderer command batch.',
  },
  className: {
    status: 'partial',
    risk: 'medium',
    adapter: 'className writes through setAttribute("class", ...) to NativeAccess.attribute.',
    remediation: 'Prefer [class] bindings or Renderer2.addClass/removeClass over wholesale className writes.',
  },
  setAttribute: {
    status: 'partial',
    risk: 'medium',
    adapter: 'NativeElement.setAttribute forwards to NativeAccess.attribute.',
    remediation: 'Prefer Renderer2.setAttribute so attributes are tracked with the view and namespace handling.',
  },
  getAttribute: {
    status: 'partial',
    risk: 'medium',
    adapter: 'NativeElement.getAttribute reads the local properties map.',
    remediation: 'Prefer component state/template bindings over reading attributes back from the node.',
  },
  hasAttribute: {
    status: 'partial',
    risk: 'medium',
    adapter: 'NativeElement.hasAttribute reads the local properties map.',
    remediation: 'Prefer component state over attribute reflection.',
  },
  removeAttribute: {
    status: 'partial',
    risk: 'medium',
    adapter: 'NativeElement.removeAttribute forwards null to NativeAccess.attribute.',
    remediation: 'Prefer Renderer2.removeAttribute for view-managed attributes.',
  },
  addEventListener: {
    status: 'partial',
    risk: 'medium',
    adapter:
      'NativeElement.addEventListener forwards to NativeAccess.listen with per-node handler bookkeeping and cleanup.',
    remediation:
      'Use Renderer2.listen: it returns an unsubscribe tied to the view lifecycle and works with Angular event handling.',
  },
  removeEventListener: {
    status: 'partial',
    risk: 'medium',
    adapter: 'NativeElement.removeEventListener drops the local handler entry.',
    remediation: 'Prefer the unsubscribe function returned by Renderer2.listen / addEventListener.',
  },
  style: {
    status: 'unsupported',
    risk: 'high',
    adapter:
      'NativeElement.style is a flat mirror object: direct writes do not call setStyle and are not sent to the host. Renderer2.setStyle is the routed path.',
    remediation:
      'Use Renderer2.setStyle/removeStyle, [style.*] bindings or ngStyle. Never mutate nativeElement.style directly.',
  },
  appendChild: {
    status: 'unsupported',
    risk: 'high',
    adapter:
      'NativeElement has no appendChild tree-mutation method; view insertion is issued by AngNativeRenderer.appendChild.',
    remediation:
      'Use Renderer2.appendChild (or template/ViewContainerRef APIs) so the native tree and Angular view stay in sync.',
  },
  append: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement append.',
    remediation: 'Use Renderer2.appendChild/insertBefore.',
  },
  removeChild: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement removeChild; removal is issued by the renderer.',
    remediation: 'Use Renderer2.removeChild or ViewContainerRef removal.',
  },
  insertBefore: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement insertBefore; insertion is issued by the renderer.',
    remediation: 'Use Renderer2.insertBefore.',
  },
  replaceChild: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement replaceChild.',
    remediation: 'Compose the view with templates and use ViewContainerRef, or Renderer2 remove+insert.',
  },
  replaceWith: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement replaceWith.',
    remediation: 'Use template/ViewContainerRef APIs or Renderer2 remove+insert.',
  },
  remove: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement remove.',
    remediation: 'Remove the view through Angular (ngIf/ViewContainerRef) or Renderer2.removeChild.',
  },
  before: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement before.',
    remediation: 'Use Renderer2.insertBefore.',
  },
  after: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement after.',
    remediation: 'Use Renderer2.insertBefore.',
  },
  innerHTML: {
    status: 'unsupported',
    risk: 'high',
    adapter:
      'There is no HTML parser on the native node; assigning innerHTML only sets an own field and creates no native views.',
    remediation:
      'Use property bindings, *ngFor, or the rich-text adapter for formatted content. Never build DOM via innerHTML.',
  },
  outerHTML: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'outerHTML is not implemented.',
    remediation: 'Use templates and Renderer2; do not serialize/reparse native nodes.',
  },
  textContent: {
    status: 'unsupported',
    risk: 'high',
    adapter:
      'The textContent field is read by the renderer; direct assignment does not issue a text-update command.',
    remediation:
      'Use interpolation, or Renderer2.setValue on a text node / Renderer2.createText + appendChild.',
  },
  innerText: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'innerText is not implemented and layout-derived text is unavailable synchronously.',
    remediation: 'Use interpolation or the text-node renderer APIs.',
  },
  value: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'Direct value assignment sets an own property; the routed path is Renderer2.setProperty / forms.',
    remediation:
      'Use reactive forms, ngModel or [value] bindings; for imperative updates use Renderer2.setProperty(el, "value", v).',
  },
  checked: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'Direct checked assignment is not routed to the native control.',
    remediation: 'Use reactive forms/ngModel/[checked], or Renderer2.setProperty.',
  },
  disabled: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'Direct disabled assignment is not routed to the native control.',
    remediation: 'Use [disabled] bindings or Renderer2.setProperty.',
  },
  selected: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'Direct selected assignment is not routed to the native control.',
    remediation: 'Use form bindings or Renderer2.setProperty.',
  },
  files: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'File lists are a web-only concept; no file-picker bridge is exposed on NativeElement.',
    remediation: 'Use the platform file-picker adapter and bind the resulting metadata to the form.',
  },
  click: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement has no click() method and synthetic DOM clicks do not reach native views.',
    remediation:
      'Call the component handler directly from code, or use the platform event/dispatch adapter; tests should dispatch through the renderer event path.',
  },
  dispatchEvent: {
    status: 'unsupported',
    risk: 'high',
    adapter: 'NativeElement does not implement dispatchEvent.',
    remediation: 'Use the renderer/platform event adapter to emit events.',
  },
  animate: {
    status: 'partial',
    risk: 'low',
    adapter:
      'NativeElement.animate forwards to the __angnativeAnimateElement WAAPI hook when installed; otherwise returns null.',
    remediation:
      'Prefer Angular animations or the animation adapter; use direct animate() only where the host hook is guaranteed.',
  },
  default: {
    status: 'unknown',
    risk: 'high',
    adapter:
      'Not in the first-slice nativeElement catalog; NativeElement exposes a small explicit surface (packages/core/src/native-element.ts).',
    remediation:
      'Confirm the member exists on NativeElement and is bridged to the host. Otherwise move the access behind a platform adapter or a Renderer2 call.',
  },
};

/* -------------------------------------------------------------------------- */
/* AST helpers                                                                */
/* -------------------------------------------------------------------------- */

function scriptKindFor(filename) {
  switch (extname(filename).toLowerCase()) {
    case '.tsx': return ts.ScriptKind.TSX;
    case '.jsx': return ts.ScriptKind.JSX;
    case '.js':
    case '.mjs':
    case '.cjs':
      return ts.ScriptKind.JS;
    case '.ts':
    case '.mts':
    case '.cts':
    default:
      return ts.ScriptKind.TS;
  }
}

function unwrapRoot(node) {
  let current = node;
  while (current) {
    if (ts.isParenthesizedExpression(current)) current = current.expression;
    else if (ts.isNonNullExpression(current)) current = current.expression;
    else if (typeof ts.isAsExpression === 'function' && ts.isAsExpression(current)) current = current.expression;
    else if (typeof ts.isTypeAssertionExpression === 'function' && ts.isTypeAssertionExpression(current)) current = current.expression;
    else break;
  }
  return current;
}

function accessName(node) {
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
    return node.argumentExpression.text;
  }
  return null;
}

function isAccessNode(node) {
  return accessName(node) !== null;
}

function nameNodeOf(accessNode) {
  if (ts.isPropertyAccessExpression(accessNode)) return accessNode.name;
  return accessNode.argumentExpression;
}

/**
 * Walks a property/element-access chain from its outermost node down to the
 * root. Returns member names in source order (root -> leaf), the access nodes
 * parallel to those members, and the unwrapped root expression.
 */
function readChain(start) {
  const members = [];
  const accessNodes = [];
  let node = start;
  while (node) {
    if (ts.isPropertyAccessExpression(node)) {
      members.unshift(node.name.text);
      accessNodes.unshift(node);
      node = node.expression;
    } else if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
      members.unshift(node.argumentExpression.text);
      accessNodes.unshift(node);
      node = node.expression;
    } else {
      break;
    }
  }
  return { root: unwrapRoot(node), members, accessNodes };
}

function isTopOfChain(node) {
  const parent = node.parent;
  if (!parent) return true;
  if ((ts.isPropertyAccessExpression(parent) || ts.isElementAccessExpression(parent)) && parent.expression === node) {
    return false;
  }
  return true;
}

function isCalleeOfCall(node) {
  const parent = node.parent;
  return Boolean(parent && ts.isCallExpression(parent) && parent.expression === node);
}

/**
 * Decides whether a chain is a direct `document` chain or a `.nativeElement`
 * chain. Returns a classification or null when the chain is unrelated.
 */
function classifyChain(chain) {
  const { root, members } = chain;
  const rootIsDocument = root && ts.isIdentifier(root) && root.text === 'document';
  const rootIsWindowDocument =
    members[0] === 'document' &&
    root && ts.isIdentifier(root) && WINDOW_ROOTS.has(root.text);

  if (rootIsDocument || rootIsWindowDocument) {
    const pathStart = rootIsDocument ? 0 : 1;
    const path = members.slice(pathStart);
    if (path.length === 0) return null;
    return {
      category: 'document',
      ruleId: RULE_DOCUMENT,
      path,
      api: `document.${path.join('.')}`,
      // Index of the `document` access node for window.document chains; -1
      // means the root identifier itself is the anchor.
      segmentIndex: rootIsWindowDocument ? 0 : -1,
    };
  }

  const nativeIndex = members.indexOf('nativeElement');
  if (nativeIndex !== -1) {
    const path = members.slice(nativeIndex + 1);
    return {
      category: 'native-element',
      ruleId: path.length === 0 ? RULE_NATIVE_ELEMENT_ESCAPE : RULE_NATIVE_ELEMENT,
      path,
      api: path.length === 0 ? 'nativeElement' : `nativeElement.${path.join('.')}`,
      segmentIndex: nativeIndex,
    };
  }

  // Bare `nativeElement.foo()` where nativeElement is itself the root ident.
  if (root && ts.isIdentifier(root) && root.text === 'nativeElement') {
    const path = members.slice();
    return {
      category: 'native-element',
      ruleId: RULE_NATIVE_ELEMENT,
      path,
      api: path.length === 0 ? 'nativeElement' : `nativeElement.${path.join('.')}`,
      segmentIndex: -1,
    };
  }

  return null;
}

function chooseAnchor(chain, classification) {
  if (classification.segmentIndex >= 0) {
    const accessNode = chain.accessNodes[classification.segmentIndex];
    if (accessNode) return nameNodeOf(accessNode) ?? accessNode;
  }
  return chain.root;
}

function resolveRule(table, classification) {
  if (classification.ruleId === RULE_NATIVE_ELEMENT_ESCAPE) return table.__escape__;
  const full = classification.path.join('.');
  if (full && Object.prototype.hasOwnProperty.call(table, full)) return table[full];
  if (classification.path.length > 0 && Object.prototype.hasOwnProperty.call(table, classification.path[0])) {
    return table[classification.path[0]];
  }
  return table.default;
}

function locationOf(sourceFile, node) {
  const target = node ?? sourceFile;
  const position = target.getStart(sourceFile);
  const { line, character } = sourceFile.getLineAndCharacterOfPosition(position);
  return { line: line + 1, column: character + 1 };
}

function snippetOf(sourceFile, node) {
  if (!node) return '';
  const text = node.getText(sourceFile).replace(/\s+/g, ' ').trim();
  return text.length > 180 ? `${text.slice(0, 177)}...` : text;
}

function defaultMessage(api, rule) {
  const phrase = STATUS_PHRASE[rule.status] ?? 'requires review';
  return `${api} ${phrase} (risk: ${rule.risk}).`;
}

function compareFindings(a, b) {
  if (a.file !== b.file) return a.file < b.file ? -1 : 1;
  if (a.line !== b.line) return a.line - b.line;
  return a.column - b.column;
}

/* -------------------------------------------------------------------------- */
/* Core scan                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Scan one source string. Returns findings ordered by file/line/column.
 * @param {string} text
 * @param {{ filename?: string }} [options]
 */
export function scanSource(text, options = {}) {
  const filename = options.filename ?? 'source.ts';
  const sourceFile = ts.createSourceFile(
    filename,
    text,
    ts.ScriptTarget.Latest,
    /* setParentNodes */ true,
    scriptKindFor(filename),
  );

  const findings = [];
  const context = { sourceFile, file: filename, findings };

  const pushFinding = (classification, chain, anchor, snippetNode, usage) => {
    const table = classification.category === 'document' ? DOCUMENT_RULES : NATIVE_ELEMENT_RULES;
    const rule = resolveRule(table, classification);
    const loc = locationOf(sourceFile, anchor);
    findings.push({
      rule: classification.ruleId,
      category: classification.category,
      file: filename,
      filename,
      line: loc.line,
      column: loc.column,
      api: classification.api,
      usage,
      status: rule.status,
      risk: rule.risk,
      message: rule.message ?? defaultMessage(classification.api, rule),
      adapter: rule.adapter,
      remediation: rule.remediation,
      snippet: snippetOf(sourceFile, snippetNode),
    });
  };

  const handleCall = (call) => {
    const callee = call.expression;
    if (!isAccessNode(callee)) return;
    const chain = readChain(callee);
    const classification = classifyChain(chain);
    if (!classification) return;
    pushFinding(classification, chain, chooseAnchor(chain, classification), call, 'call');
  };

  const handleAccess = (access) => {
    const chain = readChain(access);
    const classification = classifyChain(chain);
    if (!classification) return;
    pushFinding(classification, chain, chooseAnchor(chain, classification), access, 'access');
  };

  const visit = (node) => {
    if (ts.isCallExpression(node)) handleCall(node);
    // Only the outermost node of an access chain is handled as a property
    // usage, and call callees are owned by the CallExpression handler. This
    // keeps exactly one finding per usage chain.
    if (isAccessNode(node) && isTopOfChain(node) && !isCalleeOfCall(node)) {
      handleAccess(node);
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  findings.sort(compareFindings);
  return findings;
}

/** Scan a single file from disk. */
export function scanFile(file, options = {}) {
  const text = readFileSync(file, 'utf8');
  return scanSource(text, { ...options, filename: options.filename ?? file });
}

/**
 * Recursively collect scannable files from the given paths. Directories are
 * walked with default excludes; explicitly named files are always included.
 */
export function collectFiles(inputs, options = {}) {
  const extensions = options.extensions ?? DEFAULT_EXTENSIONS;
  const excludeDirs = options.excludeDirs ?? DEFAULT_EXCLUDE_DIRS;
  const files = [];
  const errors = [];

  const walk = (directory) => {
    let entries;
    try {
      entries = readdirSync(directory, { withFileTypes: true });
    } catch (error) {
      errors.push({ path: directory, error: error.message });
      return;
    }
    for (const entry of entries) {
      const fullPath = join(directory, entry.name);
      if (entry.isDirectory()) {
        if (!excludeDirs.has(entry.name)) walk(fullPath);
      } else if (entry.isFile()) {
        if (entry.name.endsWith('.d.ts') || entry.name.endsWith('.d.mts') || entry.name.endsWith('.d.cts')) {
          continue;
        }
        if (extensions.has(extname(entry.name).toLowerCase())) files.push(fullPath);
      }
    }
  };

  for (const input of inputs) {
    let stats;
    try {
      stats = statSync(input);
    } catch (error) {
      errors.push({ path: input, error: error.message });
      continue;
    }
    if (stats.isFile()) {
      files.push(resolve(input));
    } else if (stats.isDirectory()) {
      walk(resolve(input));
    } else {
      errors.push({ path: input, error: 'not a file or directory' });
    }
  }

  return { files, errors };
}

/**
 * Scan files/directories. Returns the full report shape used by the CLI and
 * formatters: { findings, files, errors, summary }.
 */
export function scanPaths(inputs, options = {}) {
  const { files, errors } = collectFiles(inputs, options);
  const findings = [];
  for (const file of files) {
    try {
      findings.push(...scanFile(file, options));
    } catch (error) {
      errors.push({ path: file, error: error.message });
    }
  }
  findings.sort(compareFindings);
  return { findings, files, errors, summary: summarize(findings) };
}

export function summarize(findings) {
  const summary = {
    total: findings.length,
    byRisk: { low: 0, medium: 0, high: 0 },
    byStatus: {},
    byCategory: { document: 0, 'native-element': 0 },
  };
  for (const finding of findings) {
    summary.byRisk[finding.risk] = (summary.byRisk[finding.risk] ?? 0) + 1;
    summary.byStatus[finding.status] = (summary.byStatus[finding.status] ?? 0) + 1;
    summary.byCategory[finding.category] = (summary.byCategory[finding.category] ?? 0) + 1;
  }
  return summary;
}

/* -------------------------------------------------------------------------- */
/* Formatters                                                                */
/* -------------------------------------------------------------------------- */

export function formatTextReport(result) {
  const findings = result.findings ?? [];
  const summary = result.summary ?? summarize(findings);
  const lines = [];
  lines.push(
    `AngNative compat scan (24-07 slice 1, scanner v${SCANNER_VERSION}) — ` +
      `${summary.total} finding(s) across ${result.files?.length ?? 0} file(s)`,
  );
  lines.push(
    `risk: ${summary.byRisk.high} high, ${summary.byRisk.medium} medium, ${summary.byRisk.low} low`,
  );

  if (findings.length === 0) {
    lines.push('No direct document.* or *.nativeElement usage found.');
  }

  for (const finding of findings) {
    lines.push('');
    lines.push(
      `${finding.file}:${finding.line}:${finding.column}  ` +
        `${finding.risk.toUpperCase()}  ${finding.api}  [${finding.status}/${finding.usage}]`,
    );
    lines.push(`  ${finding.message}`);
    lines.push(`  adapter:     ${finding.adapter}`);
    lines.push(`  remediation: ${finding.remediation}`);
    if (finding.snippet) lines.push(`  snippet:     ${finding.snippet}`);
  }

  if (result.errors?.length) {
    lines.push('');
    lines.push('Read errors:');
    for (const error of result.errors) lines.push(`  ! ${error.path}: ${error.error}`);
  }

  return `${lines.join('\n')}\n`;
}

export function formatJsonReport(result) {
  return `${JSON.stringify(
    {
      tool: 'angnative-compat-scan',
      task: '24-07',
      version: SCANNER_VERSION,
      summary: result.summary ?? summarize(result.findings ?? []),
      scannedFiles: result.files?.length ?? null,
      files: result.files ?? null,
      errors: result.errors ?? [],
      findings: result.findings ?? [],
    },
    null,
    2,
  )}\n`;
}

/* -------------------------------------------------------------------------- */
/* CLI                                                                       */
/* -------------------------------------------------------------------------- */

const riskOrder = ['low', 'medium', 'high'];

export function parseArgs(argv) {
  const options = { json: false, strict: false, help: false, paths: [], unknownFlag: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') {
      options.paths.push(...argv.slice(i + 1));
      break;
    }
    if (arg === '--json') options.json = true;
    else if (arg === '--strict') options.strict = true;
    else if (arg === '--fail-on' || arg.startsWith('--fail-on=')) {
      const risk = arg === '--fail-on' ? argv[++i] : arg.slice('--fail-on='.length);
      if (!riskOrder.includes(risk)) options.error = '--fail-on requires high, medium or low';
      else options.failOn = risk;
    }
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('-')) options.unknownFlag = arg;
    else options.paths.push(arg);
  }
  return options;
}

export function main(argv = process.argv.slice(2), command = 'angnative scan') {
  const options = parseArgs(argv);
  const usage = [
    'Usage: ' + command + ' [options] <path...>',
    '',
    'Scan files or directories for document and nativeElement usage.',
    'Reports include file, line, column, risk, adapter status and remediation.',
    '',
    '  --json          Print the report as JSON.',
    '  --fail-on risk  Exit 1 for findings at or above high, medium or low.',
    '  --strict        Alias for --fail-on high unless a threshold is specified.',
    '  -h, --help      Show this help.',
    '',
    'Without a threshold, findings are informational. Invalid arguments or',
    'unreadable inputs with no files scanned return exit code 2.',
    '',
    'Example: ' + command + ' --json --fail-on medium src',
    '',
  ].join('\n');

  if (options.help) {
    process.stdout.write(usage);
    return 0;
  }
  const error = options.error ||
    (options.unknownFlag && 'unknown option ' + options.unknownFlag) ||
    (options.paths.length === 0 && 'at least one input path is required');
  if (error) {
    process.stderr.write('error: ' + error + '\n\n' + usage);
    return 2;
  }

  const result = scanPaths(options.paths);
  process.stdout.write(options.json ? formatJsonReport(result) : formatTextReport(result));
  if (result.errors.length > 0 && result.files.length === 0) return 2;
  const threshold = options.failOn ?? (options.strict ? 'high' : undefined);
  if (threshold && result.findings.some(f => riskOrder.indexOf(f.risk) >= riskOrder.indexOf(threshold))) return 1;
  return 0;
}
