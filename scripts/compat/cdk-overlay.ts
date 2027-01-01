import '@angular/compiler';
import assert from 'node:assert/strict';
import {
  APP_ID,
  ApplicationRef,
  DOCUMENT,
  ElementRef,
  Injector,
  NgZone,
  RendererFactory2,
  createEnvironmentInjector,
  ɵAfterRenderManager,
} from '@angular/core';
import { Location } from '@angular/common';
import {
  Overlay,
  OverlayContainer,
  OverlayKeyboardDispatcher,
  OverlayOutsideClickDispatcher,
  OverlayPositionBuilder,
  ScrollStrategyOptions,
  ViewportRuler,
} from '@angular/cdk/overlay';
import { DomPortal } from '@angular/cdk/portal';
import { Platform } from '@angular/cdk/platform';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { _IdGenerator } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { AngNativeRenderer } from '../../packages/core/dist/renderer';

/*
 * Compatibility probe for the real @angular/cdk/overlay implementation on top
 * of AngNativeRenderer.
 *
 * Test doubles kept deliberately small and local to this probe:
 *  - FakeDocument/NativeDomNode: DOM facade around renderer-created
 *    NativeElement nodes (CDK overlay/container/portal code needs DOM methods
 *    such as appendChild, insertBefore, replaceChild, ownerDocument and CSS
 *    style/class properties).
 *  - Native layout geometry: the renderer's Node-only NativeTree install hook
 *    feeds deterministic node frames through globalThis.__angnativeFrames.
 *  - Platform/NgZone/ApplicationRef/Location/_CdkPrivateStyleLoader: minimal
 *    values for services outside the overlay/positioning path under test.
 *  - After-render scheduler implementation: the real ɵAfterRenderManager is
 *    used, with a synchronous implementation of its AfterRenderImpl-like
 *    register/unregister/execute hooks so afterNextRender can be flushed in
 *    Node without bootstrapping a full Angular application.
 *
 * The overlay service, OverlayContainer, OverlayRef, DomPortalOutlet,
 * FlexibleConnectedPositionStrategy and DomPortal are the real CDK classes.
 */

import { FakeDocument, AfterRenderSchedulerDouble } from './overlay-fixture';
const globalObject = globalThis as any;
const savedDispatch = Object.getOwnPropertyDescriptor(globalObject, 'na_dispatchBatch');
const savedResize = Object.getOwnPropertyDescriptor(globalObject, '__angnativeResize');
const savedFrames = Object.getOwnPropertyDescriptor(globalObject, '__angnativeFrames');

let renderer: AngNativeRenderer | null = null;
let env: any = null;

try {
  // Enables AngNativeRenderer's Node-only NativeTree DOM install hook. Our
  // document is injected explicitly and is NOT installed as globalThis.document,
  // so NativeTree.install still exposes __angnativeFrames().
  globalObject.na_dispatchBatch = () => {};
  renderer = new AngNativeRenderer();
  assert.equal(typeof globalObject.__angnativeFrames, 'function',
    'AngNativeRenderer NativeTree install exposes __angnativeFrames geometry hook');

  const doc = new FakeDocument(renderer, 1024, 768);
  const frames = new Map<number, any>();

  function syncFrames() {
    globalObject.__angnativeFrames([...frames.values()]);
  }

  function setFrame(nodeOrRaw: any, x: number, y: number, width: number, height: number) {
    const raw = doc.unwrap(nodeOrRaw);
    frames.set(raw.id, { node_id: raw.id, x, y, width, height });
    syncFrames();
  }

  setFrame(doc.documentElement, 0, 0, doc.viewportWidth, doc.viewportHeight);
  setFrame(doc.body, 0, 0, doc.viewportWidth, doc.viewportHeight);

  const afterRenderImpl = new AfterRenderSchedulerDouble();
  const afterRenderManager = new (ɵAfterRenderManager as any)();
  afterRenderManager.impl = afterRenderImpl;
  const flushAfterRender = () => afterRenderManager.execute();

  const run = (fn: () => unknown) => fn();
  const zone = { run, runOutsideAngular: run };
  const appRef = {
    onDestroy(_callback: () => void) { return () => {}; },
  };
  const location = {
    subscribe() { return { unsubscribe() {} }; },
    onUrlChange() { return () => {}; },
  };

  env = createEnvironmentInjector([
    { provide: DOCUMENT, useValue: doc },
    { provide: Platform, useValue: { isBrowser: true, IOS: false, ANDROID: false } },
    { provide: NgZone, useValue: zone },
    { provide: RendererFactory2, useValue: { createRenderer: () => renderer } },
    { provide: APP_ID, useValue: 'probe' },
    { provide: ApplicationRef, useValue: appRef },
    { provide: Location, useValue: location },
    { provide: ɵAfterRenderManager, useValue: afterRenderManager },
    { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
    Overlay,
    OverlayPositionBuilder,
    ScrollStrategyOptions,
    OverlayContainer,
    OverlayKeyboardDispatcher,
    OverlayOutsideClickDispatcher,
    ViewportRuler,
    _IdGenerator,
    Directionality,
  ], Injector.NULL as any);

  const overlay = env.get(Overlay);
  const overlayContainer = env.get(OverlayContainer);

  // A real native element created and parented by AngNativeRenderer is the
  // connected-position origin.
  const originRaw = renderer.createElement('button');
  renderer.appendChild(doc.unwrap(doc.body), originRaw);
  const originRef = new ElementRef(originRaw);
  setFrame(originRaw, 100, 50, 80, 30);
  assert.equal(originRaw.getBoundingClientRect().left, 100);
  assert.equal(originRaw.getBoundingClientRect().bottom, 80);

  const positionStrategy = overlay.position()
    .flexibleConnectedTo(originRef)
    .withFlexibleDimensions(false)
    .withPositions([{
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
    }]);

  const overlayRef = overlay.create({
    positionStrategy,
    panelClass: 'cdk-overlay-probe-panel',
  });
  const pane = overlayRef.overlayElement;
  const host = overlayRef.hostElement;
  const container = overlayContainer.getContainerElement();

  // The CDK creates its DOM through our document facade, which in turn creates
  // real NativeElement nodes in AngNativeRenderer's registry/tree.
  assert(renderer.getRegistry().has(doc.unwrap(pane).id), 'pane is a registered NativeElement');
  assert(renderer.getRegistry().has(doc.unwrap(host).id), 'host is a registered NativeElement');
  assert(renderer.getRegistry().has(doc.unwrap(container).id), 'container is a registered NativeElement');
  assert.equal(container.parentNode, doc.body);
  assert(container.classList.contains('cdk-overlay-container'));
  assert.equal(host.parentNode, container);
  assert.equal(pane.parentNode, host);
  assert(pane.classList.contains('cdk-overlay-pane'));
  assert.match(pane.getAttribute('id') ?? '', /^cdk-overlay-probe0$/);

  setFrame(container, 0, 0, doc.viewportWidth, doc.viewportHeight);
  setFrame(host, 0, 0, 0, 0);
  setFrame(pane, 0, 0, 180, 90);

  // Prepare a DOM portal and a sibling marker so restoration ordering can be
  // checked after detach/dispose.
  const portalRaw = renderer.createElement('div');
  portalRaw.textContent = 'overlay-content';
  const portalEl = doc.wrap(portalRaw);
  doc.body.appendChild(portalEl);
  const markerRaw = renderer.createElement('span');
  const markerEl = doc.wrap(markerRaw);
  doc.body.appendChild(markerEl);
  const portal = new DomPortal(portalEl);

  overlayRef.attach(portal);
  assert(overlayRef.hasAttached(), 'overlay reports attached after attach');
  assert(pane.contains(portalEl), 'pane contains attached DOM portal');
  assert.equal(portalEl.parentNode, pane);
  assert(pane.classList.contains('cdk-overlay-probe-panel'));
  assert(host.classList.contains('cdk-overlay-connected-position-bounding-box'));
  assert.equal(host.getAttribute('dir'), 'ltr');

  const bodyRaw = doc.unwrap(doc.body);
  const anchorRaw = bodyRaw.children
    .map((id: number) => renderer.getRegistry().get(id))
    .find((node: any) => node.nodeType === 8);
  assert(anchorRaw, 'DomPortalOutlet inserted its dom-portal comment anchor');
  assert.equal(anchorRaw.textContent, 'dom-portal');
  assert.equal(anchorRaw.parentId, bodyRaw.id);
  assert.equal(doc.wrap(anchorRaw).nextSibling, markerEl);

  // First position apply is scheduled through Angular's afterNextRender path
  // by OverlayRef.attach().
  flushAfterRender();
  assert.equal(pane.style.left, '100px');
  assert.equal(pane.style.top, '80px');
  assert.equal(host.style.top, '0');
  assert.equal(host.style.left, '0');
  assert.equal(host.style.width, '100%');
  assert.equal(host.style.height, '100%');

  // Re-layout the native origin and update the real flexible position strategy.
  setFrame(originRaw, 250, 120, 80, 30);
  const movedOrigin = originRaw.getBoundingClientRect();
  assert.equal(movedOrigin.left, 250);
  assert.equal(movedOrigin.right, 330);
  assert.equal(movedOrigin.bottom, 150);
  overlayRef.updatePosition();
  assert.equal(pane.style.left, '250px');
  assert.equal(pane.style.top, '150px');

  // Detach restores the portal anchor position immediately; host teardown is
  // deferred to the after-render hook and runs when that hook is flushed.
  overlayRef.detach();
  assert(!overlayRef.hasAttached(), 'overlay reports detached after detach');
  assert.equal(portalEl.parentNode, doc.body);
  assert.equal(anchorRaw.parentId, null);
  assert.deepEqual(doc.body.children.map((child: any) => doc.unwrap(child).id),
    [originRaw.id, doc.unwrap(container).id, portalRaw.id, markerRaw.id]);
  assert.equal(host.parentNode, container, 'host cleanup is deferred until after render');
  flushAfterRender();
  assert.equal(host.parentNode, null);
  assert.equal(container.children.length, 0);
  assert.equal(pane.children.length, 0);

  // Reattach exercises re-parenting the host and a second afterNextRender
  // positioning pass.
  overlayRef.attach(portal);
  assert(overlayRef.hasAttached());
  assert.equal(host.parentNode, container);
  assert.equal(portalEl.parentNode, pane);
  assert.equal(pane.contains(portalEl), true);
  flushAfterRender();
  assert.equal(pane.style.left, '250px');
  assert.equal(pane.style.top, '150px');

  // Dispose while attached restores the portal and removes pane + host.
  overlayRef.dispose();
  assert(!overlayRef.hasAttached());
  assert.equal(overlayRef.overlayElement, null);
  assert.equal(overlayRef.hostElement, null);
  assert.equal(portalEl.parentNode, doc.body);
  assert.equal(pane.parentNode, null);
  assert.equal(host.parentNode, null);
  assert.equal(container.children.length, 0);
  assert.deepEqual(doc.body.children.map((child: any) => doc.unwrap(child).id),
    [originRaw.id, doc.unwrap(container).id, portalRaw.id, markerRaw.id]);
  overlayRef.dispose(); // idempotent

  // Environment injector destruction runs OverlayContainer ngOnDestroy and
  // service listener cleanup.
  env.destroy();
  env = null;
  assert.equal(container.parentNode, null);
  assert.deepEqual(doc.body.children.map((child: any) => doc.unwrap(child).id),
    [originRaw.id, portalRaw.id, markerRaw.id]);
  assert.equal((renderer as any).listeners.size, 0, 'CDK overlay listeners cleaned up on injector destroy');

  console.log('PASS CDK Overlay native-origin flexible positioning, after-render apply, portal lifecycle and cleanup');
} finally {
  if (env) {
    try { env.destroy(); } catch {}
  }
  if (renderer) renderer.destroy();
  if (savedDispatch) Object.defineProperty(globalObject, 'na_dispatchBatch', savedDispatch);
  else delete globalObject.na_dispatchBatch;
  if (savedResize) Object.defineProperty(globalObject, '__angnativeResize', savedResize);
  else delete globalObject.__angnativeResize;
  if (savedFrames) Object.defineProperty(globalObject, '__angnativeFrames', savedFrames);
  else delete globalObject.__angnativeFrames;
}
