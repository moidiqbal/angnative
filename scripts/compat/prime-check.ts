import '@angular/compiler';
import assert from 'node:assert/strict';
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Checkbox } from 'primeng/checkbox';
import { mountPrime } from './prime-probe';

class CheckboxForm {
  control = new FormControl(false, { nonNullable: true });
}

Component({
  standalone: true,
  imports: [Checkbox, ReactiveFormsModule],
  template: '<p-checkbox [binary]="true" [formControl]="control"></p-checkbox>',
})(CheckboxForm);

async function verify() {
  const { instance, host, renderer, tick, destroy } = mountPrime(CheckboxForm, 'prime-check');
  try {
    await tick();
    const field = host.querySelector('p-checkbox');
    const input = field?.querySelector('input');
    assert(field && input);
    const { control } = instance;
    const check = (expected: boolean) => {
      assert.equal(control.value, expected);
      assert.equal(input.checked, expected);
      assert.equal(field.classList.contains('p-checkbox-checked'), expected);
    };
    check(false);
    control.setValue(true);
    await tick();
    check(true);
    control.disable();
    await tick();
    assert(field.classList.contains('p-disabled'));
    control.enable();
    control.reset();
    await tick();
    assert(!field.classList.contains('p-disabled'));
    check(false);
    assert(renderer.dispatchNativeEvent(input.id, 'change', { target: { checked: true } }));
    await tick();
    check(true);
    assert(control.dirty);
    assert(renderer.dispatchNativeEvent(input.id, 'blur', {}));
    assert(control.touched);
    console.log('PASS PrimeNG binary checkbox input, model, disable, reset and blur');
  } finally {
    destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
