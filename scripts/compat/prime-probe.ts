import '@angular/compiler';
import { type Type, APP_ID, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵChangeDetectionScheduler, ɵEffectScheduler } from '@angular/core';
import { DomSanitizer, ɵDomSanitizerImpl } from '@angular/platform-browser';
import { PrimeNG } from 'primeng/config';
import { BaseStyle } from 'primeng/base';
import { BaseComponentStyle } from 'primeng/basecomponent';
import { StyleScope, UseStyle } from 'primeng/usestyle';
import { UseId } from 'primeng/useid';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

function createEffectScheduler() {
  const scheduled = new Set<unknown>();
  return {
    add(handle: unknown) {
      scheduled.add(handle);
    },
    schedule(handle: unknown) {
      scheduled.add(handle);
    },
    remove(handle: unknown) {
      scheduled.delete(handle);
    },
    flush() {
      scheduled.clear();
    },
  };
}

function createStyleDocument() {
  const createStyleElement = () => ({
    isConnected: false,
    textContent: '',
    attributes: new Map<string, string>(),
    setAttribute(name: string, value: unknown) {
      this.attributes.set(name, String(value));
    },
    getAttribute(name: string) {
      return this.attributes.get(name) ?? null;
    },
  });
  return {
    head: {
      firstChild: null as unknown,
      appendChild(element: { isConnected: boolean }) {
        element.isConnected = true;
        return element;
      },
      insertBefore(element: { isConnected: boolean }) {
        element.isConnected = true;
        return element;
      },
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    createElement() {
      return createStyleElement();
    },
  };
}

// Isolate Angular's JIT view and provide a stylesheet host for PrimeNG.
// These probes exercise the native renderer in Node, with synthetic events.
export function mountPrime<T>(type: Type<T>, id: string) {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement(id + '-root');
  const documentMock = createStyleDocument();
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: documentMock },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: id },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: ɵChangeDetectionScheduler, useValue: { notify() {}, runningTick: false } },
    { provide: ɵEffectScheduler, useFactory: createEffectScheduler },
    { provide: DomSanitizer, useClass: ɵDomSanitizerImpl },
    UseStyle,
    StyleScope,
    BaseStyle,
    BaseComponentStyle,
    PrimeNG,
    UseId,
  ], Injector.NULL as any);

  const ref = createComponent(type, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.detectChanges();
    // NgModel schedules model writes in a microtask.
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
  };
  const destroy = () => {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  };
  return { renderer, host, instance: ref.instance, tick, destroy };
}
