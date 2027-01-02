import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FocusMonitor, InputModalityDetector } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { Platform } from '@angular/cdk/platform';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class ZorroCheckboxForm {
  control = new FormControl(false, Validators.requiredTrue);
}
Component({
  standalone: true,
  imports: [NzCheckboxModule, ReactiveFormsModule],
  template: '<label nz-checkbox [formControl]="control"></label>',
})(ZorroCheckboxForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('zorro-checkbox-root');
  // CDK FocusMonitor listens to the document in capture mode. Supply a
  // native document target and dispatch the captured focus events explicitly.
  const document = Object.assign(renderer.createElement('document'), {
    head: {}, defaultView: new EventTarget(),
  });
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: document },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'zorro-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {}, runningTick: false } },
    { provide: Platform, useValue: { isBrowser: true } },
    FocusMonitor,
    InputModalityDetector,
    Directionality,
  ], Injector.NULL as any);
  const ref = createComponent(ZorroCheckboxForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const input = host.querySelector('input');
    assert(input, 'rendered checkbox input element');
    const box = host.querySelector('span');
    assert(box, 'rendered checkbox wrapper span');
    assert(box.classList.contains('ant-checkbox'), 'ant-checkbox class applied on wrapper span');
    assert(input.classList.contains('ant-checkbox-input'), 'ant-checkbox-input class applied');
    assert.equal(input.type, 'checkbox');

    assert.equal(input.checked, false);
    assert(!box.classList.contains('ant-checkbox-checked'), 'checkbox unchecked initially');
    assert(!box.classList.contains('ant-checkbox-disabled'), 'checkbox enabled initially');
    assert.equal(input.disabled, false);

    ref.instance.control.setValue(true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(input.checked, true);
    assert(box.classList.contains('ant-checkbox-checked'), 'ant-checkbox-checked class applied on setValue(true)');
    assert(!box.classList.contains('ant-checkbox-disabled'), 'checkbox still enabled after setValue(true)');

    renderer.dispatchNativeEvent(input.id, 'change', {
      target: { checked: false },
      stopPropagation: () => undefined,
      preventDefault: () => undefined,
    });
    await Promise.resolve();
    assert.equal(ref.instance.control.value, false);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(input.checked, false);
    assert(!box.classList.contains('ant-checkbox-checked'), 'ant-checkbox-checked cleared after synthetic change event');

    ref.instance.control.setValue(true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(input.checked, true);
    assert(box.classList.contains('ant-checkbox-checked'), 'ant-checkbox-checked applied after second setValue(true)');

    const control = ref.instance.control;
    assert(control.dirty, 'control marked dirty by view-to-model change');
    const target = host.querySelector('label');
    assert(target);
    assert(ref.instance.control.untouched);
    assert(renderer.dispatchNativeEvent(document.id, 'focus', { type: 'focus', target }));
    assert(target.classList.contains('cdk-focused'));
    // CDK checks relatedTarget instanceof Node in its browser path.
    const needsNode = !('Node' in globalThis);
    if (needsNode) Reflect.set(globalThis, 'Node', target.constructor);
    try {
      assert(renderer.dispatchNativeEvent(document.id, 'blur', { type: 'blur', target, relatedTarget: null }));
    } finally {
      if (needsNode) Reflect.deleteProperty(globalThis, 'Node');
    }
    await Promise.resolve();
    assert(!target.classList.contains('cdk-focused'));
    assert(control.touched, 'control marked touched by blur');

    control.disable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(control.disabled, 'control reports disabled');
    assert(box.classList.contains('ant-checkbox-disabled'), 'ant-checkbox-disabled class applied');
    assert(input.disabled, 'checkbox input disabled');
    assert.equal(control.value, true);
    assert.equal(input.checked, true);
    assert(box.classList.contains('ant-checkbox-checked'), 'checked state preserved while disabled');

    control.enable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(!control.disabled, 'control reports enabled');
    assert(!box.classList.contains('ant-checkbox-disabled'), 'ant-checkbox-disabled class cleared');
    assert.equal(input.disabled, false);
    assert.equal(input.checked, true);
    assert(box.classList.contains('ant-checkbox-checked'), 'checked state preserved after enable');

    control.reset();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(control.pristine && control.untouched, 'reset restores pristine and untouched');
    assert.equal(control.value, null);
    assert(control.hasError('required'), 'requiredTrue error after reset');
    assert(!input.checked, 'checkbox unchecked after reset');
    assert(!box.classList.contains('ant-checkbox-checked'), 'ant-checkbox-checked cleared after reset');
    assert(!box.classList.contains('ant-checkbox-disabled'), 'checkbox still enabled after reset');
    assert.equal(input.disabled, false);
    console.log('PASS JIT Angular NG-ZORRO NzCheckboxComponent with ReactiveFormsModule model changes, synthetic change event and disabled state');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
