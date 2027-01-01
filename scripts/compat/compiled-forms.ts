import '@angular/compiler';
import assert from 'node:assert/strict';
import { Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, RendererFactory2 } from '@angular/core';
import { FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class ProfileForm {
  control = new FormControl('initial', Validators.required);
}
Component({ standalone: true, imports: [ReactiveFormsModule], template: '<input [formControl]="control">' })(ProfileForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('profile-form-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
  ], Injector.NULL as any);
  const ref = createComponent(ProfileForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('input');
    assert(field);
    assert.equal(field.properties.get('value'), 'initial');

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
    assert(field.disabled);
    control.enable();
    assert(!field.disabled);
    control.reset();
    assert(control.pristine && control.untouched);
    assert(control.hasError('required'));
    assert.equal(field.value, '');
    console.log('PASS JIT compiled ReactiveFormsModule [formControl] model writes and native renderer input');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
