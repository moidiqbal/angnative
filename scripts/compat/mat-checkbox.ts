import '@angular/compiler';
import { ɵINJECTOR_SCOPE } from '@angular/core';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';

import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { Platform } from '@angular/cdk/platform';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCheckbox } from '@angular/material/checkbox';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class MaterialCheckboxForm {
  control = new FormControl(false, Validators.requiredTrue);
}

Component({
  standalone: true,
  imports: [MatCheckbox, ReactiveFormsModule],
  template: `
    <mat-checkbox [formControl]="control">Checkbox</mat-checkbox>
  `,
})(MaterialCheckboxForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('material-checkbox-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-checkbox-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    { provide: ɵINJECTOR_SCOPE, useValue: "root" }, Platform,
    { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
    { provide: AfterRenderManager, useValue: { impl: { register() {}, unregister() {} } } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {} } },
  ], Injector.NULL as any);

  const ref = createComponent(MaterialCheckboxForm, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await tick();

    const matCheckbox = host.querySelector('mat-checkbox');
    assert(matCheckbox, 'rendered mat-checkbox host element');

    const input = matCheckbox.querySelector('input');
    assert(input);
    const control = ref.instance.control;
    assert(control.invalid);
    assert.equal(input.checked, false);
    control.setValue(true);
    await tick();
    assert.equal(input.checked, true);
    assert(control.valid);
    control.disable();
    await tick();
    assert(input.disabled);
    control.enable();
    await tick();
    assert(!input.disabled);
    control.reset(false);
    await tick();
    assert(!input.checked);
    assert(control.invalid);
    console.log('PASS JIT Angular Material MatCheckbox with FormControl checked and disabled updates');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
