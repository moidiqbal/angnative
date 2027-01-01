import '@angular/compiler';
import { ɵINJECTOR_SCOPE } from '@angular/core';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';

import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { Platform } from '@angular/cdk/platform';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class MaterialRadioForm {
  control = new FormControl<string | null>(null, Validators.required);
}

Component({
  standalone: true,
  imports: [MatRadioGroup, MatRadioButton, ReactiveFormsModule],
  template: `
    <mat-radio-group [formControl]="control">
      <mat-radio-button value="alpha">Alpha</mat-radio-button>
      <mat-radio-button value="beta">Beta</mat-radio-button>
    </mat-radio-group>
  `,
})(MaterialRadioForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('material-radio-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-radio-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    { provide: ɵINJECTOR_SCOPE, useValue: "root" }, Platform,
    { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
    { provide: AfterRenderManager, useValue: { impl: { register() {}, unregister() {} } } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {} } },
  ], Injector.NULL as any);

  const ref = createComponent(MaterialRadioForm, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await tick();

    const group = host.querySelector('mat-radio-group');
    assert(group, 'rendered mat-radio-group host element');

    const buttons = group.querySelectorAll('mat-radio-button');
    assert.equal(buttons.length, 2, 'rendered two mat-radio-button hosts');

    const firstInput = buttons[0].querySelector('input');
    const secondInput = buttons[1].querySelector('input');
    assert(firstInput, 'rendered first radio input');
    assert(secondInput, 'rendered second radio input');
    assert.equal(firstInput.type, 'radio');
    assert.equal(secondInput.type, 'radio');

    const control = ref.instance.control;
    assert(control.invalid);
    assert.equal(control.value, null);
    assert.equal(firstInput.checked, false);
    assert.equal(secondInput.checked, false);
    assert(!firstInput.disabled);
    assert(!secondInput.disabled);

    control.setValue('alpha');
    await tick();
    assert.equal(control.value, 'alpha');
    assert(control.valid);
    assert.equal(firstInput.checked, true);
    assert.equal(secondInput.checked, false);

    control.setValue('beta');
    await tick();
    assert.equal(control.value, 'beta');
    assert.equal(firstInput.checked, false);
    assert.equal(secondInput.checked, true);

    control.disable();
    await tick();
    assert(control.disabled);
    assert(firstInput.disabled);
    assert(secondInput.disabled);

    control.enable();
    await tick();
    assert(!control.disabled);
    assert(!firstInput.disabled);
    assert(!secondInput.disabled);
    assert.equal(secondInput.checked, true);

    control.reset();
    await tick();
    assert.equal(control.value, null);
    assert(control.invalid);
    assert.equal(firstInput.checked, false);
    assert.equal(secondInput.checked, false);

    console.log('PASS JIT Angular Material MatRadioGroup with FormControl selection and disabled updates');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
