import '@angular/compiler';
import assert from 'node:assert/strict';
import { ɵINJECTOR_SCOPE, APP_ID, ChangeDetectionStrategy, Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, NgZone, PLATFORM_ID, RendererFactory2, ViewChild, ɵAfterRenderManager as AfterRenderManager, ɵChangeDetectionScheduler as ChangeDetectionScheduler } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatOption, MatSelect } from '@angular/material/select';
import { ErrorStateMatcher, MATERIAL_ANIMATIONS } from '@angular/material/core';
import { Platform } from '@angular/cdk/platform';
import { AutofillMonitor } from '@angular/cdk/text-field';
import { LiveAnnouncer, _IdGenerator } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { Directionality } from '@angular/cdk/bidi';
import { SharedResizeObserver } from '@angular/cdk/observers/private';
import { Overlay, ScrollStrategyOptions } from '@angular/cdk/overlay';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { Subject } from 'rxjs';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';
import type { NativeElement } from '../../packages/core/dist/native-element';

class SelectFieldForm {
  control = new FormControl('pizza');
  tacosDisabled = true;
  select: MatSelect | undefined;
}
ViewChild(MatSelect)(SelectFieldForm.prototype, 'select');
Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatFormField, MatLabel, MatSelect, MatOption, ReactiveFormsModule],
  template: `
    <mat-form-field>
      <mat-label>Favorite food</mat-label>
      <mat-select [formControl]="control">
        <mat-option value="pizza">Pizza</mat-option>
        <mat-option value="tacos" [disabled]="tacosDisabled">Tacos</mat-option>
        <mat-option value="pasta">Pasta</mat-option>
      </mat-select>
    </mat-form-field>
  `,
})(SelectFieldForm);

function hasClass(el: NativeElement, name: string): boolean {
  return ((el.properties.get('class') as string | undefined) ?? '').split(/\s+/).includes(name);
}

function optionHostElement(option: MatOption): NativeElement {
  const internal = option as any;
  const element = internal._elementRef?.nativeElement ??
    (typeof internal._getHostElement === 'function' ? internal._getHostElement() : undefined);
  assert(element, 'rendered MatOption host element');
  return element as NativeElement;
}

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('material-select-root');

  const scrollStrategy = { enable() {}, disable() {}, attach() {} };
  const overlayMock = {
    create() { throw new Error('MatSelect overlay should not be opened in this probe'); },
    position() { return {}; },
    scrollStrategies: {
      reposition: () => scrollStrategy,
      block: () => scrollStrategy,
      close: () => scrollStrategy,
      noop: () => scrollStrategy,
    },
    keyboardDispatcher: { attach() {}, detach() {} },
  };
  const scrollStrategyOptionsMock = {
    reposition: () => scrollStrategy,
    block: () => scrollStrategy,
    close: () => scrollStrategy,
    noop: () => scrollStrategy,
  };
  const viewportChanges = new Subject<void>();
  const viewportRulerMock = {
    change: () => viewportChanges.asObservable(),
    getViewportSize: () => ({ width: 1024, height: 768 }),
    getViewportRect: () => ({ left: 0, top: 0, right: 1024, bottom: 768 }),
    getViewportScrollPosition: () => ({ top: 0, left: 0 }),
  };
  const liveAnnouncerMock = {
    announce() {},
    clear() {},
  };

  const env = createEnvironmentInjector([
    { provide: ɵINJECTOR_SCOPE, useValue: 'root' },
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
    { provide: PLATFORM_ID, useValue: 'server' },
    { provide: APP_ID, useValue: 'mat-field-probe' },
    { provide: NgZone, useValue: { run: (fn: () => unknown) => fn(), runOutsideAngular: (fn: () => unknown) => fn() } },
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    { provide: Overlay, useValue: overlayMock },
    { provide: ScrollStrategyOptions, useValue: scrollStrategyOptionsMock },
    { provide: ViewportRuler, useValue: viewportRulerMock },
    { provide: LiveAnnouncer, useValue: liveAnnouncerMock },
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

  const ref = createComponent(SelectFieldForm, { environmentInjector: env, hostElement: host });
  const tick = async () => {
    ref.changeDetectorRef.markForCheck();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
  };

  try {
    await tick();

    const select = ref.instance.select;
    assert(select, 'rendered MatSelect instance');
    const control = ref.instance.control;

    const formField = host.querySelector('mat-form-field');
    assert(formField, 'rendered mat-form-field host element');
    assert(hasClass(formField, 'mat-mdc-form-field'), 'mat-mdc-form-field host class');
    assert(hasClass(formField, 'mat-form-field-appearance-fill'), 'default fill appearance');
    assert(hasClass(formField, 'mat-mdc-form-field-type-mat-select'), 'MatSelect registered as form-field control');
    assert(hasClass(formField, 'mat-primary'), 'primary form-field color');
    assert(hasClass(formField, 'ng-valid'));
    assert(hasClass(formField, 'ng-pristine'));
    assert(hasClass(formField, 'ng-untouched'));
    assert(!hasClass(formField, 'mat-form-field-disabled'));
    assert(!hasClass(formField, 'mat-form-field-invalid'));

    const label = host.querySelector('mat-label');
    assert(label, 'rendered projected mat-label element');
    assert.equal(label.textContent?.trim(), 'Favorite food');

    const floatingLabel = host.querySelector('.mat-mdc-floating-label');
    assert(floatingLabel, 'rendered floating label wrapper');
    assert.equal(floatingLabel.nodeName, 'LABEL');
    assert(floatingLabel.contains(label), 'mat-label projected inside floating label');
    assert(hasClass(floatingLabel, 'mdc-floating-label--float-above'), 'label floats for selected model value');

    const selectEl = host.querySelector('mat-select');
    assert(selectEl, 'rendered mat-select host element');
    assert(hasClass(selectEl, 'mat-mdc-select'), 'mat-mdc-select host class');
    assert(!hasClass(selectEl, 'mat-mdc-select-disabled'));
    assert(!hasClass(selectEl, 'mat-mdc-select-empty'));
    assert(!hasClass(selectEl, 'mat-mdc-select-multiple'));
    assert.equal(selectEl.getAttribute('role'), 'combobox');
    assert.equal(selectEl.getAttribute('aria-haspopup'), 'listbox');
    assert.equal(selectEl.getAttribute('aria-expanded'), 'false');
    assert.equal(selectEl.getAttribute('aria-disabled'), 'false');
    assert.equal(selectEl.getAttribute('aria-required'), 'false');
    assert.equal(selectEl.getAttribute('tabindex'), '0');

    const infix = host.querySelector('.mat-mdc-form-field-infix');
    const wrapper = host.querySelector('.mat-mdc-text-field-wrapper');
    assert(infix, 'rendered .mat-mdc-form-field-infix');
    assert(wrapper, 'rendered .mat-mdc-text-field-wrapper');
    assert(formField.contains(selectEl), 'select physically parented under mat-form-field');
    assert(infix.contains(selectEl), 'select projected inside .mat-mdc-form-field-infix');
    assert(wrapper.contains(selectEl), 'select projected inside text-field wrapper');
    assert(hasClass(wrapper, 'mdc-text-field--filled'), 'fill appearance wrapper class');
    assert(!hasClass(wrapper, 'mdc-text-field--disabled'));
    assert(!hasClass(wrapper, 'mdc-text-field--invalid'));

    const selectId = selectEl.getAttribute('id');
    assert(selectId && /^mat-select-mat-field-probe\d+$/.test(selectId), 'MatSelect generated id');
    const labelId = floatingLabel.getAttribute('id');
    assert(labelId && selectEl.getAttribute('aria-labelledby')?.split(' ').includes(labelId), 'select references floating label');

    const trigger = host.querySelector('.mat-mdc-select-trigger');
    const valueContainer = host.querySelector('.mat-mdc-select-value');
    const valueText = host.querySelector('.mat-mdc-select-value-text');
    const arrowWrapper = host.querySelector('.mat-mdc-select-arrow-wrapper');
    const arrow = host.querySelector('.mat-mdc-select-arrow');
    assert(trigger, 'rendered .mat-mdc-select-trigger');
    assert(valueContainer, 'rendered .mat-mdc-select-value');
    assert(valueText, 'rendered .mat-mdc-select-value-text');
    assert(arrowWrapper, 'rendered .mat-mdc-select-arrow-wrapper');
    assert(arrow, 'rendered .mat-mdc-select-arrow');
    assert(selectEl.contains(trigger));
    assert(trigger.contains(valueContainer));
    assert(valueContainer.contains(valueText));
    assert(trigger.contains(arrowWrapper));
    assert(arrowWrapper.contains(arrow));
    assert.equal(valueContainer.textContent?.trim(), 'Pizza', 'selected MatOption viewValue rendered in trigger');
    assert.equal(valueText.textContent?.trim(), 'Pizza');

    assert.equal(select.options.length, 3, 'all projected MatOption instances registered');
    const options = select.options.toArray();
    const pizza = options.find(option => option.value === 'pizza');
    const tacos = options.find(option => option.value === 'tacos');
    const pasta = options.find(option => option.value === 'pasta');
    assert(pizza, 'projected pizza MatOption');
    assert(tacos, 'projected tacos MatOption');
    assert(pasta, 'projected pasta MatOption');

    assert.equal(pizza.viewValue, 'Pizza');
    assert.equal(tacos.viewValue, 'Tacos');
    assert.equal(pasta.viewValue, 'Pasta');

    assert.equal(pizza.selected, true);
    assert.equal(tacos.selected, false);
    assert.equal(pasta.selected, false);
    assert.equal(pizza.disabled, false);
    assert.equal(tacos.disabled, true);
    assert.equal(pasta.disabled, false);

    const pizzaEl = optionHostElement(pizza);
    const tacosEl = optionHostElement(tacos);
    const pastaEl = optionHostElement(pasta);
    assert.equal(pizzaEl.nodeName, 'MAT-OPTION');
    assert.equal(tacosEl.nodeName, 'MAT-OPTION');
    assert.equal(pastaEl.nodeName, 'MAT-OPTION');
    assert(hasClass(pizzaEl, 'mat-mdc-option'));
    assert(hasClass(tacosEl, 'mat-mdc-option'));
    assert(hasClass(pastaEl, 'mat-mdc-option'));

    assert.equal(pizzaEl.getAttribute('role'), 'option');
    assert.equal(pizzaEl.getAttribute('aria-selected'), 'true');
    assert.equal(pizzaEl.getAttribute('aria-disabled'), 'false');
    assert(hasClass(pizzaEl, 'mdc-list-item--selected'));
    assert(!hasClass(pizzaEl, 'mdc-list-item--disabled'));
    assert.equal(pizzaEl.textContent?.trim(), 'Pizza');

    assert.equal(tacosEl.getAttribute('role'), 'option');
    assert.equal(tacosEl.getAttribute('aria-selected'), 'false');
    assert.equal(tacosEl.getAttribute('aria-disabled'), 'true');
    assert(!hasClass(tacosEl, 'mdc-list-item--selected'));
    assert(hasClass(tacosEl, 'mdc-list-item--disabled'));
    assert.equal(tacosEl.textContent?.trim(), 'Tacos');

    assert.equal(pastaEl.getAttribute('role'), 'option');
    assert.equal(pastaEl.getAttribute('aria-selected'), 'false');
    assert.equal(pastaEl.getAttribute('aria-disabled'), 'false');
    assert(!hasClass(pastaEl, 'mdc-list-item--selected'));
    assert(!hasClass(pastaEl, 'mdc-list-item--disabled'));
    assert.equal(pastaEl.textContent?.trim(), 'Pasta');

    control.setValue('pasta');
    await tick();
    assert.equal(control.value, 'pasta');
    assert.equal(pizza.selected, false);
    assert.equal(tacos.selected, false);
    assert.equal(pasta.selected, true);
    assert.equal(pizzaEl.getAttribute('aria-selected'), 'false');
    assert.equal(tacosEl.getAttribute('aria-selected'), 'false');
    assert.equal(pastaEl.getAttribute('aria-selected'), 'true');
    assert(!hasClass(pizzaEl, 'mdc-list-item--selected'));
    assert(hasClass(pastaEl, 'mdc-list-item--selected'));
    assert.equal(tacosEl.getAttribute('aria-disabled'), 'true');
    assert(hasClass(tacosEl, 'mdc-list-item--disabled'));

    const updatedValue = host.querySelector('.mat-mdc-select-value');
    assert(updatedValue, 'rendered .mat-mdc-select-value after model update');
    assert.equal(updatedValue.textContent?.trim(), 'Pasta', 'trigger reflects model selection');
    assert(hasClass(floatingLabel, 'mdc-floating-label--float-above'));
    assert(!hasClass(selectEl, 'mat-mdc-select-empty'));

    control.setValue('');
    await tick();
    assert.equal(control.value, '');
    assert.equal(pizza.selected, false);
    assert.equal(tacos.selected, false);
    assert.equal(pasta.selected, false);
    assert.equal(pizzaEl.getAttribute('aria-selected'), 'false');
    assert.equal(tacosEl.getAttribute('aria-selected'), 'false');
    assert.equal(pastaEl.getAttribute('aria-selected'), 'false');
    assert(hasClass(selectEl, 'mat-mdc-select-empty'));
    const emptyValue = host.querySelector('.mat-mdc-select-value');
    assert(emptyValue, 'rendered .mat-mdc-select-value when empty');
    assert.equal(emptyValue.textContent?.trim(), '', 'trigger renders empty value');
    assert(!hasClass(floatingLabel, 'mdc-floating-label--float-above'), 'empty unfocused select unfloats label');

    control.setValue('pasta');
    await tick();
    assert.equal(control.value, 'pasta');
    assert.equal(pasta.selected, true);
    assert(hasClass(floatingLabel, 'mdc-floating-label--float-above'));
    assert(!hasClass(selectEl, 'mat-mdc-select-empty'));
    const reselectedValue = host.querySelector('.mat-mdc-select-value');
    assert(reselectedValue, 'rendered .mat-mdc-select-value after reselection');
    assert.equal(reselectedValue.textContent?.trim(), 'Pasta');

    ref.instance.tacosDisabled = false;
    await tick();
    assert.equal(tacos.disabled, false);
    assert.equal(tacosEl.getAttribute('aria-disabled'), 'false');
    assert(!hasClass(tacosEl, 'mdc-list-item--disabled'));
    assert.equal(pasta.selected, true);

    ref.instance.tacosDisabled = true;
    await tick();
    assert.equal(tacos.disabled, true);
    assert.equal(tacosEl.getAttribute('aria-disabled'), 'true');
    assert(hasClass(tacosEl, 'mdc-list-item--disabled'));
    assert.equal(pasta.selected, true);

    control.disable();
    await tick();
    assert.equal(control.disabled, true);
    assert.equal(select.disabled, true);
    assert(hasClass(selectEl, 'mat-mdc-select-disabled'));
    assert.equal(selectEl.getAttribute('aria-disabled'), 'true');
    assert.equal(selectEl.getAttribute('tabindex'), '-1');
    assert(hasClass(formField, 'mat-form-field-disabled'));
    assert(hasClass(wrapper, 'mdc-text-field--disabled'));
    assert.equal(pasta.selected, true);
    const disabledValue = host.querySelector('.mat-mdc-select-value');
    assert(disabledValue, 'rendered .mat-mdc-select-value while disabled');
    assert.equal(disabledValue.textContent?.trim(), 'Pasta', 'selection remains rendered while disabled');

    control.enable();
    await tick();
    assert.equal(control.disabled, false);
    assert.equal(select.disabled, false);
    assert(!hasClass(selectEl, 'mat-mdc-select-disabled'));
    assert.equal(selectEl.getAttribute('aria-disabled'), 'false');
    assert.equal(selectEl.getAttribute('tabindex'), '0');
    assert(!hasClass(formField, 'mat-form-field-disabled'));
    assert(!hasClass(wrapper, 'mdc-text-field--disabled'));
    assert.equal(pasta.selected, true);
    assert.equal(tacos.disabled, true);
    assert(hasClass(tacosEl, 'mdc-list-item--disabled'));

    console.log('PASS JIT Angular Material MatSelect with projected MatOption model selection and disabled state');
  } finally {
    ref.destroy();
    env.destroy();
    renderer.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
