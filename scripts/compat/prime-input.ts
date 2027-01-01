import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵChangeDetectionScheduler, ɵEffectScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, ɵDomSanitizerImpl } from '@angular/platform-browser';
import { InputText } from 'primeng/inputtext';
import { PrimeNG } from 'primeng/config';
import { BaseStyle } from 'primeng/base';
import { BaseComponentStyle } from 'primeng/basecomponent';
import { StyleScope, UseStyle } from 'primeng/usestyle';
import { UseId } from 'primeng/useid';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class PrimeProfileForm {
  control = new FormControl('initial', Validators.required);
}
Component({
  standalone: true,
  imports: [InputText, ReactiveFormsModule],
  template: '<input pInputText [formControl]="control">',
})(PrimeProfileForm);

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
  const host = renderer.createElement('prime-profile-root');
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
    UseStyle,
    StyleScope,
    BaseStyle,
    BaseComponentStyle,
    PrimeNG,
    UseId,
  ], Injector.NULL as any);
  const ref = createComponent(PrimeProfileForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('input');
    assert(field, 'rendered input[pInputText] element');
    assert.equal(field.properties.get('value'), 'initial');
    assert(field.classList.contains('p-inputtext'), 'p-inputtext directive class applied');
    assert(field.classList.contains('p-component'), 'p-component directive class applied');
    assert(field.classList.contains('p-filled'), 'p-filled class applied for initial value');

    ref.instance.control.setValue('edit');
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.properties.get('value'), 'edit');

    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'مرحبا' } });
    assert.equal(ref.instance.control.value, 'مرحبا');

    ref.instance.control.setValue('Updated');
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.properties.get('value'), 'Updated');

    const control = ref.instance.control;
    assert(control.dirty);
    renderer.dispatchNativeEvent(field.id, 'blur', {});
    assert(control.touched);

    control.disable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.disabled, true);
    assert.equal(field.properties.get('disabled'), true);
    control.enable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.disabled, false);
    assert.equal(field.properties.get('disabled'), false);

    control.reset();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(control.pristine && control.untouched);
    assert(control.hasError('required'));
    assert.equal(field.value, '');
    assert(!field.classList.contains('p-filled'), 'p-filled class cleared after reset');
    console.log('PASS JIT PrimeNG pInputText with ReactiveFormsModule directive classes, model writes, synthetic input and disabled state');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
