import { ɵINJECTOR_SCOPE } from '@angular/core';
import '@angular/compiler';
import { fromEvent, map } from 'rxjs';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FocusMonitor, InputModalityDetector } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { Platform } from '@angular/cdk/platform';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

class ZorroSwitchForm {
  control = new FormControl(false, { nonNullable: true });
}
Component({
  standalone: true,
  imports: [NzSwitchModule, ReactiveFormsModule],
  template: '<nz-switch [formControl]="control"></nz-switch>',
})(ZorroSwitchForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('zorro-switch-root');
  const env = createEnvironmentInjector([
    { provide: ɵINJECTOR_SCOPE, useValue: 'root' },
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'zorro-switch-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {}, runningTick: false } },
    Platform,
    // Relay native blur to the CDK monitor boundary without a browser document.
    { provide: FocusMonitor, useValue: {
      monitor: (el: EventTarget) => fromEvent(el, 'blur').pipe(map(() => null)),
      stopMonitoring() {},
    } },
    InputModalityDetector,
    Directionality,
  ], Injector.NULL as any);
  const ref = createComponent(ZorroSwitchForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();

    const switchHost = host.querySelector('nz-switch');
    assert(switchHost, 'rendered nz-switch host element');
    const button = switchHost.querySelector('button');
    assert(button, 'rendered switch button');
    assert(button.classList.contains('ant-switch'), 'ant-switch class applied');
    assert(!button.classList.contains('ant-switch-checked'), 'unchecked initially');
    assert(!button.classList.contains('ant-switch-disabled'), 'not disabled initially');
    assert.equal(button.getAttribute('disabled'), null);
    assert.equal(button.disabled, false);
    assert(!button.properties.get('disabled'));
    assert.equal(ref.instance.control.value, false);

    const control = ref.instance.control;

    control.setValue(true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(control.value, true);
    assert(button.classList.contains('ant-switch-checked'), 'checked class after model write');
    assert(!button.classList.contains('ant-switch-disabled'));

    renderer.dispatchNativeEvent(switchHost.id, 'click', { preventDefault() {} });
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(control.value, false, 'click toggles control to false');
    assert(!button.classList.contains('ant-switch-checked'), 'unchecked class after click');
    assert(control.dirty, 'control dirty after user toggle');
    assert.equal(control.touched, false);
    renderer.dispatchNativeEvent(button.id, 'blur', {});
    await Promise.resolve();
    assert(control.touched, 'control touched after blur');

    renderer.dispatchNativeEvent(switchHost.id, 'click', { preventDefault() {} });
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(control.value, true, 'click toggles control to true');
    assert(button.classList.contains('ant-switch-checked'), 'checked class after second click');

    control.disable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(button.classList.contains('ant-switch-disabled'), 'ant-switch-disabled class applied');
    // NzSwitch binds the disabled property rather than the HTML attribute.
    assert.equal(button.disabled, true);
    assert.equal(button.properties.get('disabled'), true);

    renderer.dispatchNativeEvent(switchHost.id, 'click', { preventDefault() {} });
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(control.value, true, 'click ignored while disabled');
    assert(button.classList.contains('ant-switch-checked'), 'remain checked while disabled');

    control.enable();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert(!button.classList.contains('ant-switch-disabled'), 'ant-switch-disabled class cleared');
    assert.equal(button.getAttribute('disabled'), null);
    assert.equal(button.disabled, false);
    assert.equal(button.properties.get('disabled'), false);

    control.setValue(false);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(control.value, false);
    assert(!button.classList.contains('ant-switch-checked'), 'checked class cleared after model write false');

    console.log('PASS JIT Angular NG-ZORRO NzSwitchComponent with ReactiveFormsModule boolean FormControl, rendered classes, click toggling and disabled state');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });

