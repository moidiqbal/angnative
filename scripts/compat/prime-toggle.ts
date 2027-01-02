import '@angular/compiler';
import assert from 'node:assert/strict';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { mountPrime } from './prime-probe';

class ToggleForm {
  value = signal(false);
}

Component({
  standalone: true,
  imports: [ToggleSwitchModule, FormsModule],
  template: '<p-toggleswitch [(ngModel)]="value" />',
})(ToggleForm);

async function verify() {
  const { instance, host, renderer, tick, destroy } = mountPrime(ToggleForm, 'prime-toggle');
  try {
    await tick();
    const field = host.querySelector('p-toggleswitch');
    const input = field?.querySelector('input');
    assert(field && input);
    const check = (expected: boolean) => {
      assert.equal(instance.value(), expected);
      assert.equal(input.checked, expected);
    };
    check(false);
    instance.value.set(true);
    await tick();
    check(true);
    instance.value.set(false);
    await tick();
    check(false);
    assert(renderer.dispatchNativeEvent(field.id, 'click', {}));
    await tick();
    check(true);
    console.log('PASS PrimeNG ToggleSwitch two-way ngModel and native click');
  } finally {
    destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
