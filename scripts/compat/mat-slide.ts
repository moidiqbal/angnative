import '@angular/compiler';
import { ɵINJECTOR_SCOPE } from '@angular/core';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';

import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { Platform } from '@angular/cdk/platform';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class MaterialSlideToggleForm {
  control = new FormControl(false, Validators.requiredTrue);
}

Component({
  standalone: true,
  imports: [MatSlideToggle, ReactiveFormsModule],
  template: `
    <mat-slide-toggle [formControl]="control">Slide</mat-slide-toggle>
  `,
})(MaterialSlideToggleForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('material-slide-toggle-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {}, body: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-slide-toggle-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    { provide: ɵINJECTOR_SCOPE, useValue: "root" }, Platform,
    { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
    { provide: AfterRenderManager, useValue: { impl: { register() {}, unregister() {} } } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {} } },
  ], Injector.NULL as any);

  const ref = createComponent(MaterialSlideToggleForm, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await tick();

    const matSlideToggle = host.querySelector('mat-slide-toggle');
    assert(matSlideToggle, 'rendered mat-slide-toggle host element');

    const input = matSlideToggle.querySelector('button');
    assert(input);
    const control = ref.instance.control;
    assert(control.invalid);
    assert.equal(input.getAttribute('aria-checked'), 'false');
    control.setValue(true);
    await tick();
    assert.equal(input.getAttribute('aria-checked'), 'true');
    assert(control.valid);
    control.disable();
    await tick();
    assert(input.disabled);
    control.enable();
    await tick();
    assert(!input.disabled);
    control.reset(false);
    await tick();
    assert.equal(input.getAttribute('aria-checked'), 'false');
    assert(control.invalid);
    console.log('PASS JIT Angular Material MatSlideToggle with FormControl checked and disabled updates');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
