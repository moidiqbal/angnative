// Node fixture supplies DOCUMENT for Angular style-host lookup.
import '@angular/compiler';
import assert from 'node:assert/strict';
import { DOCUMENT, Component, createComponent, createEnvironmentInjector, Injector, RendererFactory2 } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class Profile { name = 'Moid'; }
Component({ standalone: true, imports: [FormsModule], template: '<input [(ngModel)]="name">' })(Profile);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('profile-root');
  const env = createEnvironmentInjector([{ provide: DOCUMENT, useValue: {} }, { provide: RendererFactory2, useValue: factory }], Injector.NULL as any);
  const ref = createComponent(Profile, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('input');
    assert(field);
    assert.equal(field.value, 'Moid');
    renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'مرحبا' } });
    assert.equal(ref.instance.name, 'مرحبا');
    ref.instance.name = 'Updated';
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(field.value, 'Updated');
    console.log('PASS JIT ngModel two-way binding with native renderer');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
