import '@angular/compiler';
import assert from 'node:assert/strict';
import { ɵINJECTOR_SCOPE, APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵChangeDetectionScheduler, ɵEffectScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, ɵDomSanitizerImpl } from '@angular/platform-browser';
import { FilterService } from 'primeng/api';
import { Select } from 'primeng/select';
import { PrimeNG } from 'primeng/config';
import { BaseStyle } from 'primeng/base';
import { BaseComponentStyle } from 'primeng/basecomponent';
import { StyleScope, UseStyle } from 'primeng/usestyle';
import { UseId } from 'primeng/useid';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class PrimeSelectForm {
  choices = ['initial', 'Updated'];
  control = new FormControl('initial', Validators.required);
}
Component({
  standalone: true,
  imports: [Select, ReactiveFormsModule],
  template: '<p-select [options]="choices" [formControl]="control"></p-select>',
})(PrimeSelectForm);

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

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('prime-select-root');
  const documentMock = createStyleDocument();
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: documentMock },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'prime-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: ɵChangeDetectionScheduler, useValue: { notify() {}, runningTick: false } },
    { provide: ɵEffectScheduler, useFactory: createEffectScheduler },
    { provide: DomSanitizer, useClass: ɵDomSanitizerImpl },
    { provide: ɵINJECTOR_SCOPE, useValue: 'root' },
    UseStyle,
    StyleScope,
    BaseStyle,
    BaseComponentStyle,
    PrimeNG,
    UseId, FilterService,
  ], Injector.NULL as any);
  const ref = createComponent(PrimeSelectForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('p-select');
    assert(field);
    const control = ref.instance.control;
    const label = () => {
      const el = field.querySelector('.p-select-label');
      assert(el);
      return el.children.map(id => renderer.getRegistry().get(id))
        .filter(child => child.nodeType === 3).map(child => child.textContent).join('').trim();
    };
    assert.equal(label(), 'initial');
    control.setValue('Updated');
    ref.changeDetectorRef.detectChanges();
    assert.equal(label(), 'Updated');
    control.disable();
    ref.changeDetectorRef.detectChanges();
    assert(field.classList.contains('p-disabled'));
    control.enable();
    control.reset();
    ref.changeDetectorRef.detectChanges();
    assert(!field.classList.contains('p-disabled'));
    assert(control.hasError('required'));
    assert.equal(label(), '');
    assert(!field.classList.contains('p-inputwrapper-filled'));
    console.log('PASS PrimeNG Select rendered label, model update, disabled and reset');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
