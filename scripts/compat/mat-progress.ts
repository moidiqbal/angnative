import '@angular/compiler';
import assert from 'node:assert/strict';
import { ANIMATION_MODULE_TYPE, APP_ID, ChangeDetectionStrategy, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';
import { ErrorStateMatcher, MATERIAL_ANIMATIONS } from '@angular/material/core';
import { Platform } from '@angular/cdk/platform';
import { AutofillMonitor } from '@angular/cdk/text-field';
import { _IdGenerator } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { Directionality } from '@angular/cdk/bidi';
import { SharedResizeObserver } from '@angular/cdk/observers/private';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';
import type { NativeElement } from '../../packages/core/dist/native-element';

class ProgressBarProbe {
  value = 42;
  ariaLabel: string | null = 'Upload progress';
  ariaLabelledBy: string | null = 'upload-progress-label';
}

Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatProgressBar],
  template: `
    <mat-progress-bar
      mode="determinate"
      [value]="value"
      #bar
      [attr.aria-valuetext]="bar.value + '%'"
      [attr.aria-label]="ariaLabel"
      [attr.aria-labelledby]="ariaLabelledBy"
    ></mat-progress-bar>
  `,
})(ProgressBarProbe);

function hasClass(el: NativeElement, name: string): boolean {
  return ((el.properties.get('class') as string | undefined) ?? '').split(/\s+/).includes(name);
}

function attr(el: NativeElement, name: string): string | null {
  const value = el.getAttribute(name);
  return value === undefined ? null : value;
}

function readStyleValue(el: NativeElement, prop: string) {
  return el.styles.get(prop);
}

function scaleXValue(el: NativeElement): number | null {
  const transform = readStyleValue(el, 'transform');
  if (!transform) return null;
  const match = /scaleX\(\s*([+-]?(?:\d+\.?\d*|\.\d+))\s*\)/i.exec(transform);
  return match ? Number(match[1]) : null;
}

function assertScaleX(el: NativeElement, expected: number, message: string): void {
  const actual = scaleXValue(el);
  assert(actual !== null, `${message}: primary bar transform should contain scaleX (got ${String(readStyleValue(el, 'transform'))})`);
  assert(Math.abs(actual - expected) < 1e-9, `${message}: scaleX ${actual} should equal ${expected}`);
}

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('progress-bar-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-progress-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    { provide: ANIMATION_MODULE_TYPE, useValue: 'NoopAnimations' },
    Platform,
    AutofillMonitor,
    _IdGenerator,
    ErrorStateMatcher,
    Directionality,
    SharedResizeObserver,
    { provide: _CdkPrivateStyleLoader, useValue: { load() {} } },
    { provide: ChangeDetectionScheduler, useValue: { notify() {} } },
    { provide: AfterRenderManager, useValue: { impl: { register() {}, unregister() {} } } },
  ], Injector.NULL as any);

  const ref = createComponent(ProgressBarProbe, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.markForCheck();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await tick();

    const progressBar = host.querySelector('mat-progress-bar');
    assert(progressBar, 'rendered mat-progress-bar host element');

    assert(hasClass(progressBar, 'mat-mdc-progress-bar'), 'mat-mdc-progress-bar host class');
    assert(hasClass(progressBar, 'mdc-linear-progress'), 'mdc-linear-progress host class');
    assert(!hasClass(progressBar, 'mdc-linear-progress--indeterminate'), 'determinate mode is not indeterminate');
    assert(!hasClass(progressBar, 'mdc-linear-progress--closed'), 'determinate mode is not closed/query');

    assert.equal(attr(progressBar, 'role'), 'progressbar');
    assert.equal(attr(progressBar, 'aria-valuemin'), '0');
    assert.equal(attr(progressBar, 'aria-valuemax'), '100');
    assert.equal(attr(progressBar, 'mode'), 'determinate');
    assert.equal(attr(progressBar, 'aria-valuenow'), '42');
    assert.equal(attr(progressBar, 'aria-valuetext'), '42%');
    assert.equal(attr(progressBar, 'aria-label'), 'Upload progress');
    assert.equal(attr(progressBar, 'aria-labelledby'), 'upload-progress-label');

    const primaryBar = host.querySelector('.mdc-linear-progress__primary-bar');
    assert(primaryBar, 'rendered primary progress bar');
    assert(progressBar.contains(primaryBar), 'primary bar is inside mat-progress-bar');
    assert.equal(primaryBar.nodeName, 'DIV');
    assert(hasClass(primaryBar, 'mdc-linear-progress__bar'), 'primary bar has MDC bar class');
    assert(hasClass(primaryBar, 'mdc-linear-progress__primary-bar'), 'primary bar has primary class');

    const primaryInner = primaryBar.querySelector('.mdc-linear-progress__bar-inner');
    assert(primaryInner, 'rendered primary progress bar inner element');
    assertScaleX(primaryBar, 0.42, 'initial value 42');

    ref.instance.value = 73;
    await tick();
    assert.equal(attr(progressBar, 'aria-valuenow'), '73');
    assert.equal(attr(progressBar, 'aria-valuetext'), '73%');
    assertScaleX(primaryBar, 0.73, 'updated value 73');

    ref.instance.value = 140;
    await tick();
    assert.equal(attr(progressBar, 'aria-valuenow'), '100');
    assert.equal(attr(progressBar, 'aria-valuetext'), '100%');
    assertScaleX(primaryBar, 1, 'clamped upper bound 100');

    ref.instance.value = -25;
    await tick();
    assert.equal(attr(progressBar, 'aria-valuenow'), '0');
    assert.equal(attr(progressBar, 'aria-valuetext'), '0%');
    assertScaleX(primaryBar, 0, 'clamped lower bound 0');

    ref.instance.value = 55;
    ref.instance.ariaLabel = 'Download progress';
    ref.instance.ariaLabelledBy = 'download-progress-label';
    await tick();
    assert.equal(attr(progressBar, 'aria-valuenow'), '55');
    assert.equal(attr(progressBar, 'aria-valuetext'), '55%');
    assert.equal(attr(progressBar, 'aria-label'), 'Download progress');
    assert.equal(attr(progressBar, 'aria-labelledby'), 'download-progress-label');
    assertScaleX(primaryBar, 0.55, 'value 55');

    ref.instance.ariaLabel = null;
    ref.instance.ariaLabelledBy = null;
    await tick();
    assert.equal(attr(progressBar, 'aria-label'), null);
    assert.equal(attr(progressBar, 'aria-labelledby'), null);
    assert.equal(attr(progressBar, 'aria-valuenow'), '55');
    assert.equal(attr(progressBar, 'aria-valuetext'), '55%');

    ref.instance.ariaLabel = 'Finalizing';
    await tick();
    assert.equal(attr(progressBar, 'aria-label'), 'Finalizing');
    assert.equal(attr(progressBar, 'aria-labelledby'), null);

    console.log('PASS JIT Angular Material MatProgressBar determinate value and aria bindings with AngNativeRendererFactory2');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}

verify().catch(error => { console.error(error); process.exitCode = 1; });
