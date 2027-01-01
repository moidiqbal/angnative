import '@angular/compiler';
import assert from 'node:assert/strict';
import { Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, RendererFactory2 } from '@angular/core';
import { COMPOSITION_BUFFER_MODE, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class CompositionForm {
  control = new FormControl('hello', Validators.required);
}
Component({ standalone: true, imports: [ReactiveFormsModule], template: '<input [formControl]="control">' })(CompositionForm);

async function mount(compositionMode?: boolean) {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('composition-form-root');
  const providers: any[] = [
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
  ];
  if (compositionMode !== undefined) {
    providers.push({ provide: COMPOSITION_BUFFER_MODE, useValue: compositionMode });
  }
  const env = createEnvironmentInjector(providers, Injector.NULL as any);
  const ref = createComponent(CompositionForm, { environmentInjector: env, hostElement: host });
  ref.changeDetectorRef.detectChanges();
  await Promise.resolve();
  const field = host.querySelector('input');
  assert(field);
  return { ref, env, field, renderer };
}

async function verifyBuffered(label: string, compositionMode?: boolean) {
  const { ref, env, field, renderer } = await mount(compositionMode);
  try {
    const control = ref.instance.control;
    assert.equal(field.properties.get('value'), 'hello');

    renderer.dispatchNativeEvent(field.id, 'compositionstart', { target: { value: 'に' } });
    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'にほ' } });
    assert.equal(control.value, 'hello');
    assert.equal(control.dirty, false);
    assert.equal(control.pristine, true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(control.value, 'hello');
    assert.equal(control.dirty, false);

    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'にほん' } });
    assert.equal(control.value, 'hello');
    assert.equal(control.dirty, false);

    renderer.dispatchNativeEvent(field.id, 'compositionend', { target: { value: '日本' } });
    assert.equal(control.value, '日本');
    assert.equal(control.dirty, true);
    assert.equal(control.pristine, false);

    control.setValue(control.value);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.properties.get('value'), '日本');
    assert.equal(field.value, '日本');

    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: '日本!' } });
    assert.equal(control.value, '日本!');

    console.log(`PASS ${label}: input events during composition buffered and applied on compositionend`);
  } finally {
    ref.destroy();
    env.destroy();
  }
}

async function verifyUnbuffered() {
  const { ref, env, field, renderer } = await mount(false);
  try {
    const control = ref.instance.control;
    assert.equal(field.properties.get('value'), 'hello');

    renderer.dispatchNativeEvent(field.id, 'compositionstart', { target: { value: 'に' } });
    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'に' } });
    assert.equal(control.value, 'に');
    assert.equal(control.dirty, true);

    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'にほ' } });
    assert.equal(control.value, 'にほ');

    renderer.dispatchNativeEvent(field.id, 'compositionend', { target: { value: 'にほ' } });
    assert.equal(control.value, 'にほ');

    control.setValue(control.value);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.properties.get('value'), 'にほ');
    assert.equal(field.value, 'にほ');

    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'にほん' } });
    assert.equal(control.value, 'にほん');

    console.log('PASS COMPOSITION_BUFFER_MODE=false: input events update the control during composition');
  } finally {
    ref.destroy();
    env.destroy();
  }
}

async function verify() {
  await verifyBuffered('COMPOSITION_BUFFER_MODE default', undefined);
  await verifyBuffered('COMPOSITION_BUFFER_MODE=true', true);
  await verifyUnbuffered();
  console.log('PASS JIT compiled ReactiveFormsModule [formControl] IME composition buffering with COMPOSITION_BUFFER_MODE');
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
