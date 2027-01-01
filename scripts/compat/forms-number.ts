import '@angular/compiler';
import assert from 'node:assert/strict';
import { Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, RendererFactory2 } from '@angular/core';
import { FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class NumberInputForm {
  control = new FormControl<number | null>(null, Validators.required);
}
Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: '<input type="number" [formControl]="control">',
})(NumberInputForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('number-input-form-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
  ], Injector.NULL as any);
  const ref = createComponent(NumberInputForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('input');
    assert(field);
    assert.equal(field.properties.get('value'), '');
    assert.equal(ref.instance.control.value, null);
    assert.equal(ref.instance.control.hasError('required'), true);

    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: '0' } });
    assert.equal(ref.instance.control.value, 0);
    assert.equal(ref.instance.control.hasError('required'), false);
    assert.equal(String(field.properties.get('value')), '0');
    assert(ref.instance.control.dirty);

    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: '' } });
    assert.equal(ref.instance.control.value, null);
    assert.equal(ref.instance.control.hasError('required'), true);
    assert.equal(field.properties.get('value'), '');

    ref.instance.control.setValue(0);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(ref.instance.control.value, 0);
    assert.equal(ref.instance.control.hasError('required'), false);
    assert.equal(String(field.properties.get('value')), '0');

    ref.instance.control.setValue(null);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(ref.instance.control.value, null);
    assert.equal(ref.instance.control.hasError('required'), true);
    assert.equal(field.properties.get('value'), '');

    renderer.dispatchNativeEvent(field.id, 'blur', {});
    assert(ref.instance.control.touched);

    const control = ref.instance.control;
    control.reset();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(control.value, null);
    assert(control.pristine && control.untouched);
    assert.equal(control.hasError('required'), true);
    assert.equal(field.properties.get('value'), '');

    console.log('PASS JIT compiled ReactiveFormsModule NumberValueAccessor handles empty and zero');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
