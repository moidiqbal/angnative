import '@angular/compiler';
import assert from 'node:assert/strict';
import { Component, signal } from '@angular/core';
import { Button } from 'primeng/button';
import { mountPrime } from './prime-probe';

class ButtonForm {
  label = signal('Initial Label');
  disabled = signal(false);
  clicks = 0;
}

Component({
  standalone: true,
  imports: [Button],
  template: '<p-button [label]="label()" [disabled]="disabled()" (onClick)="clicks = clicks + 1"></p-button>',
})(ButtonForm);

async function verify() {
  const { instance, host, renderer, tick, destroy } = mountPrime(ButtonForm, 'prime-btn');
  try {
    await tick();
    const button = host.querySelector('button');
    assert(button);
    const label = () => button.querySelector('.p-button-label')?.childNodes
      .filter((node: { nodeType: number }) => node.nodeType === 3)
      .map((node: { textContent: string | null }) => node.textContent).join('');
    assert.equal(label(), 'Initial Label');
    assert.equal(button.disabled, false);

    const enabledValue = button.properties.get('disabled');
    instance.label.set('Updated Label');
    await tick();
    assert.equal(label(), 'Updated Label');

    // PrimeNG binds the native button property with [disabled].
    instance.disabled.set(true);
    await tick();
    assert.equal(button.disabled, true);
    assert.equal(button.properties.get('disabled'), true);
    instance.disabled.set(false);
    await tick();
    assert.equal(button.disabled, false);
    assert.equal(button.properties.get('disabled'), enabledValue);

    assert(renderer.dispatchNativeEvent(button.id, 'click', {}));
    assert.equal(instance.clicks, 1);
    console.log('PASS PrimeNG button updates text, disabled state and click output');
  } finally {
    destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
