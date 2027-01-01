import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2 } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInput } from '@angular/material/input';
import { Platform } from '@angular/cdk/platform';
import { AutofillMonitor } from '@angular/cdk/text-field';
import { _IdGenerator } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { ErrorStateMatcher } from '@angular/material/core';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class MaterialProfileForm {
  control = new FormControl('initial', Validators.required);
}
Component({
  standalone: true,
  imports: [MatInput, ReactiveFormsModule],
  template: '<input matInput [formControl]="control">',
})(MaterialProfileForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('material-profile-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'material-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    Platform,
    AutofillMonitor,
    _IdGenerator,
    ErrorStateMatcher,
    { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
  ], Injector.NULL as any);
  const ref = createComponent(MaterialProfileForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('input');
    assert(field, 'rendered input[matInput] element');
    assert.equal(field.properties.get('value'), 'initial');
    assert(field.classList.contains('mat-mdc-input-element'));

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
    console.log('PASS JIT Angular Material MatInput with ReactiveFormsModule model writes, synthetic input and disabled state');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
