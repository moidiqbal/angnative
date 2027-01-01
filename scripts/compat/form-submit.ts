import '@angular/compiler';
import assert from 'node:assert/strict';
import { Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, RendererFactory2 } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

type ProfileValue = { name: string | null; email: string | null };

class ProfileForm {
  profile = new FormGroup({
    name: new FormControl<string | null>('Moid', Validators.required),
    email: new FormControl<string | null>('moid@example.com', [Validators.required, Validators.email]),
  });
  submitted: ProfileValue[] = [];
  submitCount = 0;
  resetCount = 0;
  lastSubmitMethod: unknown = null;

  onSubmit(event: any) {
    this.submitCount++;
    this.lastSubmitMethod = event?.target?.method ?? null;
    this.profile.markAllAsTouched();
    if (this.profile.valid) {
      this.submitted.push(this.profile.getRawValue());
    }
  }

  resetForm() {
    this.resetCount++;
    this.profile.reset({ name: '', email: '' });
    this.submitted = [];
  }
}
Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="profile" (ngSubmit)="onSubmit($event)">
      <input id="name" formControlName="name" required>
      <input id="email" formControlName="email" required>
      <button type="submit">Save</button>
      <button type="button" (click)="resetForm()">Reset</button>
    </form>
  `,
})(ProfileForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('form-submit-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
  ], Injector.NULL as any);
  const ref = createComponent(ProfileForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();

    const formNode = host.querySelector('form');
    const nameInput = host.querySelector('#name');
    const emailInput = host.querySelector('#email');
    const buttons = host.querySelectorAll('button');
    assert(formNode, 'rendered form[formGroup] element');
    assert(nameInput, 'rendered name input[formControlName] element');
    assert(emailInput, 'rendered email input[formControlName] element');
    assert.equal(buttons.length, 2, 'rendered submit and reset buttons');
    const submitButton = buttons[0];
    const resetButton = buttons[1];
    assert.equal(submitButton.getAttribute('type'), 'submit');
    assert.equal(resetButton.getAttribute('type'), 'button');

    const profile = ref.instance.profile;
    const name = profile.controls.name;
    const email = profile.controls.email;
    assert.equal(nameInput.properties.get('value'), 'Moid');
    assert.equal(emailInput.properties.get('value'), 'moid@example.com');
    assert.equal(profile.valid, true);
    assert.equal(ref.instance.submitted.length, 0);

    // Synthetic user input clears the required name field.
    assert.equal(renderer.dispatchNativeEvent(nameInput.id, 'input', { target: { value: '' } }), true);
    assert.equal(name.value, '');
    assert.equal(name.errors?.['required'], true);
    assert.equal(name.touched, false);
    assert.equal(profile.valid, false);
    assert.equal(renderer.dispatchNativeEvent(nameInput.id, 'blur', {}), true);
    assert.equal(name.touched, true);

    // ngSubmit still fires for invalid forms, but the component refuses to record it.
    let invalidSubmitPrevented = false;
    assert.equal(renderer.dispatchNativeEvent(formNode.id, 'submit', {
      target: { method: 'post' },
      preventDefault() { invalidSubmitPrevented = true; },
    }), true);
    assert.equal(ref.instance.submitCount, 1);
    assert.equal(ref.instance.lastSubmitMethod, 'post');
    assert.equal(ref.instance.submitted.length, 0);
    assert.equal(invalidSubmitPrevented, false, 'FormGroupDirective does not call preventDefault for method=post');
    assert.equal(name.touched, true);
    assert.equal(email.touched, true);

    // Synthetic user input updates both formControlName controls, including non-ASCII text.
    assert.equal(renderer.dispatchNativeEvent(nameInput.id, 'input', { target: { value: 'محمد' } }), true);
    assert.equal(renderer.dispatchNativeEvent(emailInput.id, 'input', { target: { value: 'mohamed@example.com' } }), true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(name.value, 'محمد');
    assert.equal(email.value, 'mohamed@example.com');
    assert.equal(profile.valid, true);
    assert.equal(nameInput.properties.get('value'), 'محمد');
    assert.equal(emailInput.properties.get('value'), 'mohamed@example.com');

    // Valid submit reaches the (ngSubmit) handler with the original event payload.
    let validSubmitPrevented = false;
    assert.equal(renderer.dispatchNativeEvent(formNode.id, 'submit', {
      target: { method: 'post' },
      preventDefault() { validSubmitPrevented = true; },
    }), true);
    assert.equal(ref.instance.submitCount, 2);
    assert.equal(ref.instance.submitted.length, 1);
    assert.deepEqual(ref.instance.submitted[0], { name: 'محمد', email: 'mohamed@example.com' });
    assert.equal(validSubmitPrevented, false);

    // Reset button click invokes the template (click) handler and resets the FormGroup.
    assert.equal(renderer.dispatchNativeEvent(resetButton.id, 'click', {}), true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(ref.instance.resetCount, 1);
    assert.equal(ref.instance.submitted.length, 0);
    assert.equal(profile.valid, false);
    assert.equal(name.value, '');
    assert.equal(email.value, '');
    assert.equal(name.hasError('required'), true);
    assert.equal(email.hasError('required'), true);
    assert.equal(name.pristine, true);
    assert.equal(name.untouched, true);
    assert.equal(email.pristine, true);
    assert.equal(email.untouched, true);
    assert.equal(nameInput.properties.get('value'), '');
    assert.equal(emailInput.properties.get('value'), '');
    assert.equal(ref.instance.submitCount, 2);

    // Native form reset event path through FormGroupDirective (reset) listener.
    renderer.dispatchNativeEvent(nameInput.id, 'input', { target: { value: 'Draft' } });
    renderer.dispatchNativeEvent(emailInput.id, 'input', { target: { value: 'draft@example.com' } });
    assert.equal(profile.value.name, 'Draft');
    assert.equal(renderer.dispatchNativeEvent(formNode.id, 'reset', {}), true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(profile.value.name, null);
    assert.equal(profile.value.email, null);
    assert.equal(nameInput.properties.get('value'), '');
    assert.equal(emailInput.properties.get('value'), '');
    assert.equal(name.hasError('required'), true);
    assert.equal(email.hasError('required'), true);

    console.log('PASS JIT ReactiveFormsModule formGroup/formControlName, required validation, synthetic input, ngSubmit and reset');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
