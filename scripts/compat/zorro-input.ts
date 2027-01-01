import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FocusMonitor, InputModalityDetector } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { Platform } from '@angular/cdk/platform';
import { NzInputDirective } from 'ng-zorro-antd/input';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class ZorroProfileForm {
  control = new FormControl('initial', Validators.required);
}
Component({
  standalone: true,
  imports: [NzInputDirective, ReactiveFormsModule],
  template: '<input nz-input [formControl]="control">',
})(ZorroProfileForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('zorro-profile-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'zorro-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {}, runningTick: false } },
    Platform,
    FocusMonitor,
    InputModalityDetector,
    Directionality,
  ], Injector.NULL as any);
  const ref = createComponent(ZorroProfileForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    const field = host.querySelector('input');
    assert(field, 'rendered input[nz-input] element');
    assert.equal(field.properties.get('value'), 'initial');
    assert(field.classList.contains('ant-input'), 'ant-input directive class applied');
    assert(field.classList.contains('ant-input-outlined'), 'ant-input-outlined default variant class applied');
    assert(!field.classList.contains('ant-input-disabled'), 'not disabled initially');
    assert.equal(field.getAttribute('disabled'), null);
    assert.equal(field.getAttribute('type'), 'text');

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
    assert(field.classList.contains('ant-input-disabled'), 'ant-input-disabled class applied');
    assert.equal(field.properties.get('attr:disabled'), 'true');
    assert.equal(field.getAttribute('disabled'), 'true');
    assert.equal(field.disabled, true);
    assert.equal(field.properties.get('disabled'), true);

    control.enable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(!field.classList.contains('ant-input-disabled'), 'ant-input-disabled class cleared');
    assert.equal(field.getAttribute('disabled'), null);
    assert.equal(field.disabled, false);
    assert.equal(field.properties.get('disabled'), false);

    control.reset();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(control.pristine && control.untouched);
    assert(control.hasError('required'));
    assert.equal(field.value, '');
    console.log('PASS JIT Angular NG-ZORRO NzInputDirective with ReactiveFormsModule directive classes, model writes, synthetic input and disabled state');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
