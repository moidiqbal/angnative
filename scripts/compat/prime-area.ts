import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵChangeDetectionScheduler, ɵEffectScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, ɵDomSanitizerImpl } from '@angular/platform-browser';
import { Textarea } from 'primeng/textarea';
import { PrimeNG } from 'primeng/config';
import { BaseStyle } from 'primeng/base';
import { BaseComponentStyle } from 'primeng/basecomponent';
import { StyleScope, UseStyle } from 'primeng/usestyle';
import { UseId } from 'primeng/useid';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

const initialArabic = 'مرحبا بالعالم\nهذا نص متعدد الأسطر';

class PrimeArabicTextareaForm {
  control = new FormControl(initialArabic, Validators.required);
}
Component({
  standalone: true,
  imports: [Textarea, ReactiveFormsModule],
  template: '<textarea pTextarea [formControl]="control"></textarea>',
})(PrimeArabicTextareaForm);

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
  const host = renderer.createElement('prime-arabic-textarea-root');
  const documentMock = createStyleDocument();
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: documentMock },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'prime-textarea-arabic-probe' },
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
  const ref = createComponent(PrimeArabicTextareaForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('textarea');
    assert(field, 'rendered textarea[pTextarea] element');
    assert.equal(field.properties.get('value'), initialArabic);
    assert.equal(field.value, initialArabic);
    assert(field.classList.contains('p-textarea'), 'p-textarea directive class applied');
    assert(field.classList.contains('p-component'), 'p-component directive class applied');
    assert(field.classList.contains('p-filled'), 'p-filled class applied for initial Arabic multiline value');

    const updatedArabic = 'سطر أول\nسطر ثانٍ\nسطر ثالث';
    ref.instance.control.setValue(updatedArabic);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.properties.get('value'), updatedArabic);
    assert.equal(field.value, updatedArabic);

    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'مرحبا' } });
    assert.equal(ref.instance.control.value, 'مرحبا');

    const typedArabic = 'مرحبا\nكيف حالك اليوم؟\nأهلاً وسهلاً';
    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: typedArabic } });
    assert.equal(ref.instance.control.value, typedArabic, 'multiline Arabic input event updates form model');
    assert(ref.instance.control.dirty, 'control marked dirty after Arabic input');
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(field.classList.contains('p-filled'), 'p-filled class retained for multiline Arabic value');

    const control = ref.instance.control;
    renderer.dispatchNativeEvent(field.id, 'blur', {});
    assert(control.touched, 'control marked touched after blur');

    const nextArabic = 'نص محدث\nسطر جديد';
    control.setValue(nextArabic);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.properties.get('value'), nextArabic);
    assert.equal(field.value, nextArabic);

    control.setValue('');
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.value, '');
    assert(!field.classList.contains('p-filled'), 'p-filled class cleared for empty textarea value');
    console.log('PASS JIT PrimeNG pTextarea with ReactiveFormsModule multiline Arabic input model update, rendered state, and touched/filled classes');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
