// Node fixture supplies DOCUMENT for Angular style-host lookup.
import '@angular/compiler';
import assert from 'node:assert/strict';
import { provideZonelessChangeDetection, signal, ɵINJECTOR_SCOPE, DOCUMENT, Component, createComponent, createEnvironmentInjector, Injector, RendererFactory2 } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class Profile {
  model = signal({ name: 'Moid' });
  fields = form(this.model, path => required(path.name));
}
Component({ standalone: true, imports: [FormField], template: '<input [formField]="fields.name">' })(Profile);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('profile-root');
  const env = createEnvironmentInjector([provideZonelessChangeDetection(), { provide: ɵINJECTOR_SCOPE, useValue: "root" }, { provide: DOCUMENT, useValue: {} }, { provide: RendererFactory2, useValue: factory }], Injector.NULL as any);
  const ref = createComponent(Profile, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('input');
    assert(field);
    assert.equal(field.value, 'Moid');
    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'مرحبا' } });
    assert.equal(ref.instance.model().name, 'مرحبا');
    ref.instance.model.set({name: 'Updated'});
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.value, 'Updated');
    const state = ref.instance.fields.name();
    assert.equal(state.valid(), true);
    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: '' } });
    renderer.dispatchNativeEvent(field.id, 'blur', {});
    ref.changeDetectorRef.detectChanges();
    assert.equal(state.dirty(), true);
    assert.equal(state.touched(), true);
    assert.equal(state.invalid(), true);
    assert(state.errors().some(error => error.kind === 'required'));
    ref.instance.fields().reset({name: 'Reset'});
    ref.changeDetectorRef.detectChanges();
    assert.equal(field.value, 'Reset');
    assert.equal(state.valid(), true);
    assert.equal(state.touched(), false);
    assert.equal(state.dirty(), false);
    console.log('PASS Signal Forms input, Arabic, required, blur and reset');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
