import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ErrorStateMatcher, MATERIAL_ANIMATIONS } from '@angular/material/core';
import { Platform } from '@angular/cdk/platform';
import { AutofillMonitor } from '@angular/cdk/text-field';
import { _IdGenerator } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { Directionality } from '@angular/cdk/bidi';
import { SharedResizeObserver } from '@angular/cdk/observers/private';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';
import type { ElementRegistry, NativeElement } from '../../packages/core/dist/native-element';

const ERROR_MESSAGE = 'Email is required';

class MaterialErrorForm {
  control = new FormControl('', Validators.required);
}
Component({
  standalone: true,
  imports: [MatFormField, MatLabel, MatError, MatInput, ReactiveFormsModule],
  template: `
    <mat-form-field>
      <mat-label>Email address</mat-label>
      <input matInput [formControl]="control">
      <mat-error>Email is required</mat-error>
    </mat-form-field>
  `,
})(MaterialErrorForm);

function hasClass(el: NativeElement, name: string): boolean {
  return ((el.properties.get('class') as string | undefined) ?? '').split(/\s+/).includes(name);
}

function descendants(root: NativeElement, registry: ElementRegistry): NativeElement[] {
  const result: NativeElement[] = [];
  const visit = (el: NativeElement) => {
    for (const id of el.children) {
      const child = registry.get(id);
      result.push(child);
      visit(child);
    }
  };
  visit(root);
  return result;
}

function hasAncestor(el: NativeElement, ancestor: NativeElement, registry: ElementRegistry): boolean {
  let current: NativeElement | null = el;
  while (current && current.parentId !== null) {
    const parent = registry.get(current.parentId);
    if (parent === ancestor) return true;
    current = parent;
  }
  return false;
}

function textOf(el: NativeElement, registry: ElementRegistry): string {
  if (el.textContent !== null) return el.textContent;
  return el.children.map(id => textOf(registry.get(id), registry)).join('');
}

function isShown(el: NativeElement, root: NativeElement, registry: ElementRegistry): boolean {
  let current: NativeElement | null = el;
  while (current) {
    if (current.getAttribute('hidden') !== null) return false;
    const hidden = current.properties.get('hidden');
    if (hidden === true || hidden === '') return false;
    const animationState = current.properties.get('@transitionMessages');
    if (animationState === 'exit' || animationState === 'hidden') return false;
    if (current === root) break;
    if (current.parentId === null) return false;
    current = registry.get(current.parentId);
  }
  return true;
}

function findDisplayedError(root: NativeElement, registry: ElementRegistry): NativeElement | null {
  const matches = descendants(root, registry).filter(el =>
    el.nodeName === 'MAT-ERROR' &&
    textOf(el, registry) === ERROR_MESSAGE &&
    isShown(el, root, registry));
  return matches.length > 0 ? matches[0] : null;
}

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const registry = renderer.getRegistry();
  const host = renderer.createElement('material-error-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-error-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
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

  const ref = createComponent(MaterialErrorForm, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await tick();

    const all = descendants(host, registry);
    const formField = all.find(el => el.nodeName === 'MAT-FORM-FIELD');
    assert(formField, 'rendered mat-form-field host element');
    assert(hasClass(formField, 'mat-mdc-form-field'), 'mat-mdc-form-field host class');
    assert(hasClass(formField, 'mat-mdc-form-field-type-mat-input'), 'MatInput registered as form-field control');

    const label = all.find(el => el.nodeName === 'MAT-LABEL');
    assert(label, 'rendered projected mat-label element');
    assert.equal(textOf(label, registry), 'Email address');

    const input = all.find(el => el.nodeName === 'INPUT');
    assert(input, 'rendered projected input[matInput] element');
    const inputId = input.getAttribute('id');
    assert(inputId && /^mat-input-mat-error-probe\d+$/.test(inputId), 'MatInput generated id');

    const wrapper = all.find(el => hasClass(el, 'mat-mdc-text-field-wrapper'));
    assert(wrapper, 'rendered .mat-mdc-text-field-wrapper');

    const control = ref.instance.control;

    // Initial state: required control is invalid, but pristine/untouched, so the error is not shown.
    assert.equal(control.value, '');
    assert(control.invalid && control.hasError('required'));
    assert(control.pristine);
    assert(!control.touched);
    assert(hasClass(formField, 'ng-invalid'));
    assert(hasClass(formField, 'ng-pristine'));
    assert(hasClass(formField, 'ng-untouched'));
    assert(!hasClass(formField, 'mat-form-field-invalid'), 'error styling waits for touched state');
    assert(!hasClass(wrapper, 'mdc-text-field--invalid'));
    assert.equal(findDisplayedError(formField, registry), null, 'mat-error hidden while untouched');

    // Real synthetic blur marks the control touched and reveals the error.
    assert.equal(renderer.dispatchNativeEvent(input.id, 'blur', {}), true);
    await tick();
    assert(control.touched, 'blur marks FormControl touched');
    assert(hasClass(formField, 'ng-touched'));
    assert(!hasClass(formField, 'ng-untouched'));
    assert(hasClass(formField, 'mat-form-field-invalid'), 'invalid form-field class after touch');
    assert(hasClass(wrapper, 'mdc-text-field--invalid'), 'invalid wrapper class after touch');

    const shownError = findDisplayedError(formField, registry);
    assert(shownError, 'mat-error displayed when invalid and touched');
    assert.equal(shownError.nodeName, 'MAT-ERROR');
    assert.equal(textOf(shownError, registry), ERROR_MESSAGE);
    assert(hasClass(shownError, 'mat-mdc-form-field-error'));
    assert(hasAncestor(shownError, formField, registry), 'mat-error rendered under mat-form-field');
    const errorWrapper = descendants(formField, registry).find(el => hasClass(el, 'mat-mdc-form-field-error-wrapper'));
    assert(errorWrapper, 'rendered .mat-mdc-form-field-error-wrapper while error shown');
    assert(hasAncestor(shownError, errorWrapper, registry), 'mat-error projected inside error wrapper');

    // Make the control valid: the error disappears while touched state remains.
    control.setValue('user@example.com');
    await tick();
    assert.equal(input.value, 'user@example.com');
    assert.equal(input.properties.get('value'), 'user@example.com');
    assert(control.valid && !control.hasError('required'));
    assert(control.touched, 'touched state persists after becoming valid');
    assert(hasClass(formField, 'ng-valid'));
    assert(hasClass(formField, 'ng-touched'));
    assert(!hasClass(formField, 'mat-form-field-invalid'), 'invalid form-field class clears once valid');
    assert(!hasClass(wrapper, 'mdc-text-field--invalid'), 'invalid wrapper class clears once valid');
    assert.equal(findDisplayedError(formField, registry), null, 'mat-error hidden once control is valid');

    // Becoming invalid again while already touched immediately shows the error again.
    control.setValue('');
    await tick();
    assert(control.invalid && control.touched);
    assert(hasClass(formField, 'mat-form-field-invalid'));
    assert(hasClass(wrapper, 'mdc-text-field--invalid'));
    assert(findDisplayedError(formField, registry), 'mat-error shown again when invalid and touched');

    // And clearing the error state hides it again.
    control.setValue('restored@example.com');
    await tick();
    assert(control.valid);
    assert(!hasClass(formField, 'mat-form-field-invalid'));
    assert(!hasClass(wrapper, 'mdc-text-field--invalid'));
    assert.equal(findDisplayedError(formField, registry), null, 'mat-error hidden after becoming valid again');

    console.log('PASS JIT Angular Material MatError conditional display: hidden while untouched, shown when invalid and touched, hidden again when valid');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
