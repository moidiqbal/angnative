import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FocusMonitor, InputModalityDetector } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { Platform } from '@angular/cdk/platform';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class ZorroProfileRadio {
  control = new FormControl('initial', Validators.required);
}
Component({
  standalone: true,
  imports: [NzRadioModule, ReactiveFormsModule],
  template: `
    <nz-radio-group [formControl]="control">
      <label nz-radio nzValue="initial">Initial</label>
      <label nz-radio nzValue="edit">Edit</label>
      <label nz-radio nzValue="مرحبا">مرحبا</label>
    </nz-radio-group>
  `,
})(ZorroProfileRadio);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('zorro-profile-root');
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
  const ref = createComponent(ZorroProfileRadio, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();

    const group = host.querySelector('nz-radio-group');
    assert(group, 'rendered nz-radio-group element');
    assert(group.classList.contains('ant-radio-group'), 'ant-radio-group class applied');

    const labels = Array.from(host.querySelectorAll('label')) as any[];
    const allInputs = Array.from(host.querySelectorAll('input')) as any[];
    const inputs = allInputs.filter((el: any) => el.getAttribute('type') === 'radio');

    assert.equal(labels.length, 3, 'rendered three nz-radio labels');
    assert.equal(inputs.length, 3, 'rendered three radio inputs');
    assert(inputs.every((input: any) => input.classList.contains('ant-radio-input')), 'ant-radio-input class applied to each radio input');
    assert(labels.every((label: any) => label.classList.contains('ant-radio-wrapper')), 'ant-radio-wrapper class applied to each radio label');

    assert.equal(inputs[0].properties.get('checked'), true, 'initial radio is checked');
    assert.equal(inputs[1].properties.get('checked'), false, 'second radio is unchecked');
    assert.equal(inputs[2].properties.get('checked'), false, 'third radio is unchecked');
    assert(labels[0].classList.contains('ant-radio-wrapper-checked'), 'ant-radio-wrapper-checked applied to initial radio');
    assert(!labels[1].classList.contains('ant-radio-wrapper-checked'), 'second wrapper not checked initially');
    assert(!labels[2].classList.contains('ant-radio-wrapper-checked'), 'third wrapper not checked initially');

    ref.instance.control.setValue('edit');
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(ref.instance.control.value, 'edit');
    assert.equal(inputs[0].properties.get('checked'), false, 'initial radio unchecked after model write');
    assert.equal(inputs[1].properties.get('checked'), true, 'edit radio checked after model write');
    assert.equal(inputs[2].properties.get('checked'), false, 'third radio still unchecked after model write');
    assert(!labels[0].classList.contains('ant-radio-wrapper-checked'), 'initial wrapper unchecked after model write');
    assert(labels[1].classList.contains('ant-radio-wrapper-checked'), 'edit wrapper checked after model write');
    assert(!labels[2].classList.contains('ant-radio-wrapper-checked'), 'third wrapper unchecked after model write');

    renderer.dispatchNativeEvent(labels[2].id, 'click', {
      target: { checked: true, value: 'مرحبا' },
      currentTarget: { checked: true, value: 'مرحبا' },
      stopPropagation() {},
      preventDefault() {},
    });
    assert.equal(ref.instance.control.value, 'مرحبا');
    assert(ref.instance.control.dirty, 'control dirty after radio selection');
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(inputs[0].properties.get('checked'), false, 'initial radio unchecked after selection');
    assert.equal(inputs[1].properties.get('checked'), false, 'edit radio unchecked after selection');
    assert.equal(inputs[2].properties.get('checked'), true, 'arabic radio checked after selection');
    assert(!labels[0].classList.contains('ant-radio-wrapper-checked'), 'initial wrapper unchecked after selection');
    assert(!labels[1].classList.contains('ant-radio-wrapper-checked'), 'edit wrapper unchecked after selection');
    assert(labels[2].classList.contains('ant-radio-wrapper-checked'), 'arabic wrapper checked after selection');

    const target = labels[2];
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
    assert(ref.instance.control.touched, 'control touched after radio blur');

    const control = ref.instance.control;
    control.disable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(inputs.every((input: any) => input.properties.get('disabled') === true), 'disabled property applied to all radio inputs');
    assert(inputs.every((input: any) => input.disabled === true), 'native disabled property true for all radio inputs');
    assert(labels.every((label: any) => label.classList.contains('ant-radio-wrapper-disabled')), 'ant-radio-wrapper-disabled applied to all radio labels');

    control.enable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(inputs.every((input: any) => input.properties.get('disabled') === false), 'disabled property cleared on all radio inputs');
    assert(inputs.every((input: any) => input.disabled === false), 'native disabled property false for all radio inputs');
    assert(labels.every((label: any) => !label.classList.contains('ant-radio-wrapper-disabled')), 'ant-radio-wrapper-disabled cleared from all radio labels');

    control.reset();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(control.pristine && control.untouched, 'control reset to pristine and untouched');
    assert(control.hasError('required'), 'required error present after reset');
    assert(inputs.every((input: any) => input.properties.get('checked') === false), 'all radio inputs unchecked after reset');
    assert(labels.every((label: any) => !label.classList.contains('ant-radio-wrapper-checked')), 'all radio wrappers unchecked after reset');

    console.log('PASS JIT Angular NG-ZORRO RadioGroup selection with ReactiveFormsModule model writes, synthetic click and disabled state');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
