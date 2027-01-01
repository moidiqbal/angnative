import '@angular/compiler';
import assert from 'node:assert/strict';
import { provideZonelessChangeDetection, signal, ɵINJECTOR_SCOPE, DOCUMENT, Component, createComponent, createEnvironmentInjector, Injector, RendererFactory2 } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class Profile {
  model = signal({ name: 'Moid', active: false });
  fields = form(this.model, path => required(path.name));
}
Component({ standalone: true, imports: [FormField], template: '<input type="checkbox" [formField]="fields.active">' })(Profile);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('profile-root');
  const env = createEnvironmentInjector([
    provideZonelessChangeDetection(),
    { provide: ɵINJECTOR_SCOPE, useValue: "root" },
    { provide: DOCUMENT, useValue: {} },
    { provide: RendererFactory2, useValue: factory },
  ], Injector.NULL as any);
  const ref = createComponent(Profile, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const checkbox = host.querySelector('input');
    assert(checkbox);
    assert.equal(checkbox.checked, false);

    const state = ref.instance.fields.active();
    renderer.dispatchNativeEvent(checkbox.id, 'input', { target: { type: 'checkbox', checked: true, value: 'on' } });
    assert.equal(ref.instance.model().active, true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(checkbox.checked, true);
    assert.equal(state.dirty(), true);

    renderer.dispatchNativeEvent(checkbox.id, 'input', { target: { type: 'checkbox', checked: false, value: 'on' } });
    assert.equal(ref.instance.model().active, false);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(checkbox.checked, false);

    ref.instance.model.set({ name: 'Updated', active: true });
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(checkbox.checked, true);

    renderer.dispatchNativeEvent(checkbox.id, 'blur', {});
    ref.changeDetectorRef.detectChanges();
    assert.equal(state.touched(), true);

    ref.instance.fields().reset({ name: 'Reset', active: false });
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(checkbox.checked, false);
    assert.equal(ref.instance.model().active, false);
    assert.equal(state.dirty(), false);
    assert.equal(state.touched(), false);
    assert.equal(state.valid(), true);
    console.log('PASS Signal Forms checkbox boolean updates and reset');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
