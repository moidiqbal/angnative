import '@angular/compiler';
import assert from 'node:assert/strict';
import { APP_ID, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { Platform } from '@angular/cdk/platform';
import { AutofillMonitor } from '@angular/cdk/text-field';
import { _IdGenerator } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { Directionality } from '@angular/cdk/bidi';
import { SharedResizeObserver } from '@angular/cdk/observers/private';
import { ErrorStateMatcher } from '@angular/material/core';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';
import type { ElementRegistry, NativeElement } from '../../packages/core/dist/native-element';

class MaterialFieldForm {
  control = new FormControl('initial', Validators.required);
}
Component({
  standalone: true,
  imports: [MatFormField, MatLabel, MatInput, ReactiveFormsModule],
  template: `
    <mat-form-field>
      <mat-label>Display name</mat-label>
      <input matInput [formControl]="control">
    </mat-form-field>
  `,
})(MaterialFieldForm);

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

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const registry = renderer.getRegistry();
  const host = renderer.createElement('material-field-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-field-probe' },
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

  const ref = createComponent(MaterialFieldForm, { environmentInjector: env, hostElement: host });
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
    assert(hasClass(formField, 'mat-form-field-appearance-fill'), 'default fill appearance');
    assert(hasClass(formField, 'mat-mdc-form-field-type-mat-input'), 'MatInput registered as form-field control');

    const label = all.find(el => el.nodeName === 'MAT-LABEL');
    assert(label, 'rendered projected mat-label element');
    assert.equal(textOf(label, registry), 'Display name');

    const floatingLabel = all.find(el => hasClass(el, 'mat-mdc-floating-label'));
    assert(floatingLabel, 'rendered floating label wrapper');
    assert.equal(floatingLabel.nodeName, 'LABEL');
    assert(hasAncestor(label, floatingLabel, registry), 'mat-label projected inside floating label');

    const input = all.find(el => el.nodeName === 'INPUT');
    assert(input, 'rendered projected input[matInput] element');

    const infix = all.find(el => hasClass(el, 'mat-mdc-form-field-infix'));
    const wrapper = all.find(el => hasClass(el, 'mat-mdc-text-field-wrapper'));
    assert(infix, 'rendered .mat-mdc-form-field-infix');
    assert(wrapper, 'rendered .mat-mdc-text-field-wrapper');
    assert(hasAncestor(input, formField, registry), 'input physically parented under mat-form-field');
    assert(hasAncestor(input, infix, registry), 'input projected inside .mat-mdc-form-field-infix');
    assert(hasAncestor(input, wrapper, registry), 'input projected inside text-field wrapper');
    assert(hasClass(wrapper, 'mdc-text-field--filled'), 'fill appearance wrapper class');

    assert(hasClass(input, 'mat-mdc-input-element'));
    assert(hasClass(input, 'mat-mdc-form-field-input-control'));
    assert(hasClass(input, 'mdc-text-field__input'));
    assert(hasClass(input, 'mat-input-server'), 'server platform marks MatInput server-side');
    assert.equal(input.properties.get('value'), 'initial');
    assert.equal(input.value, 'initial');

    const inputId = input.getAttribute('id');
    assert(inputId && /^mat-input-mat-field-probe\d+$/.test(inputId), 'MatInput generated id');
    assert.equal(floatingLabel.getAttribute('for'), inputId, 'floating label for points to input id');

    assert(hasClass(floatingLabel, 'mdc-floating-label--float-above'), 'label floats for non-empty initial value');
    assert(hasClass(formField, 'ng-valid'));
    assert(hasClass(formField, 'ng-pristine'));
    assert(hasClass(formField, 'ng-untouched'));
    assert(hasClass(formField, 'mat-primary'));

    let requiredMarker = descendants(formField, registry).find(el => hasClass(el, 'mat-mdc-form-field-required-marker'));
    assert(requiredMarker, 'required marker rendered for required FormControl');
    assert.equal(requiredMarker.getAttribute('aria-hidden'), 'true');
    assert(hasAncestor(requiredMarker, floatingLabel, registry));
    assert.equal(input.properties.get('required'), true);
    assert.equal(input.getAttribute('aria-required'), 'true');

    const control = ref.instance.control;

    // Change the required control to an empty value: stays required/invalid, label unfloats.
    control.setValue('');
    await tick();
    assert.equal(control.value, '');
    assert(control.invalid && control.hasError('required'));
    assert.equal(input.value, '');
    assert.equal(input.properties.get('value'), '');
    assert(!hasClass(floatingLabel, 'mdc-floating-label--float-above'), 'empty unfocused field unfloats label');
    assert(hasClass(formField, 'ng-invalid'));
    assert(!hasClass(formField, 'mat-form-field-invalid'), 'error styling waits for touched state');

    // Real synthetic blur listener marks control touched and surfaces error state.
    assert.equal(renderer.dispatchNativeEvent(input.id, 'blur', {}), true);
    await tick();
    assert(control.touched, 'blur marks FormControl touched');
    assert(hasClass(formField, 'mat-form-field-invalid'), 'invalid form-field class after touch');
    assert(hasClass(wrapper, 'mdc-text-field--invalid'), 'invalid wrapper class after touch');
    assert(hasClass(formField, 'ng-touched'));
    assert(!hasClass(formField, 'ng-untouched'));

    // Change the required control to a valid non-empty value.
    control.setValue('Updated');
    await tick();
    assert.equal(input.value, 'Updated');
    assert.equal(input.properties.get('value'), 'Updated');
    assert(control.valid && !control.hasError('required'));
    assert(hasClass(floatingLabel, 'mdc-floating-label--float-above'), 'label floats again for non-empty value');
    assert(hasClass(formField, 'ng-valid'));
    assert(!hasClass(formField, 'mat-form-field-invalid'), 'invalid class clears once valid');
    assert(!hasClass(wrapper, 'mdc-text-field--invalid'), 'wrapper invalid clears once valid');

    // Changing the required validator updates the required marker and input required binding.
    control.removeValidators(Validators.required);
    control.updateValueAndValidity();
    await tick();
    assert(!control.hasValidator(Validators.required));
    assert.equal(descendants(formField, registry).find(el => hasClass(el, 'mat-mdc-form-field-required-marker')), undefined, 'marker removed');
    assert.equal(input.properties.get('required'), false);
    assert.equal(input.getAttribute('aria-required'), 'false');

    control.addValidators(Validators.required);
    control.updateValueAndValidity();
    await tick();
    assert(control.hasValidator(Validators.required));
    requiredMarker = descendants(formField, registry).find(el => hasClass(el, 'mat-mdc-form-field-required-marker'));
    assert(requiredMarker, 'required marker restored after adding required validator');
    assert.equal(input.properties.get('required'), true);
    assert.equal(input.getAttribute('aria-required'), 'true');

    // Programmatic disable/enable of the required control updates both input and form-field state.
    control.disable();
    await tick();
    assert.equal(input.disabled, true);
    assert.equal(input.properties.get('disabled'), true);
    assert(hasClass(formField, 'mat-form-field-disabled'));
    assert(hasClass(wrapper, 'mdc-text-field--disabled'));

    control.enable();
    await tick();
    assert.equal(input.disabled, false);
    assert.equal(input.properties.get('disabled'), false);
    assert(!hasClass(formField, 'mat-form-field-disabled'));
    assert(!hasClass(wrapper, 'mdc-text-field--disabled'));

    // Synthetic input event still flows through MatInput + DefaultValueAccessor to the FormControl.
    assert.equal(renderer.dispatchNativeEvent(input.id, 'input', { target: { value: 'typed' } }), true);
    await tick();
    assert.equal(control.value, 'typed');
    assert.equal(input.value, 'typed');
    assert.equal(input.properties.get('value'), 'typed');
    assert(control.dirty);

    console.log('PASS JIT Angular Material MatFormField with MatLabel and MatInput projected content and required FormControl updates');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
