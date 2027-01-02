import '@angular/compiler';
import assert from 'node:assert/strict';
import { Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, RendererFactory2 } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

type ContactRawValue = { email: string | null; phone: string | null };
type ProfileRawValue = { name: string | null; contact: ContactRawValue };

class NestedProfileForm {
  profile = new FormGroup({
    name: new FormControl<string | null>('Moid', Validators.required),
    contact: new FormGroup({
      email: new FormControl<string | null>('moid@example.com', [Validators.required, Validators.email]),
      phone: new FormControl<string | null>({ value: '', disabled: true }, Validators.required),
    }),
  });
  submitted: ProfileRawValue[] = [];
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
    this.profile.reset({ name: '', contact: { email: '', phone: { value: '', disabled: true } } });
    this.submitted = [];
  }
}
Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="profile" (ngSubmit)="onSubmit($event)">
      <input id="name" formControlName="name" required>
      <div formGroupName="contact">
        <input id="email" formControlName="email" required>
        <input id="phone" formControlName="phone">
      </div>
      <button type="submit">Save</button>
      <button type="button" (click)="resetForm()">Reset</button>
    </form>
  `,
})(NestedProfileForm);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('nested-profile-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
  ], Injector.NULL as any);
  const ref = createComponent(NestedProfileForm, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();

    const formNode = host.querySelector('form');
    const nameInput = host.querySelector('#name');
    const emailInput = host.querySelector('#email');
    const phoneInput = host.querySelector('#phone');
    const buttons = host.querySelectorAll('button');
    assert(formNode, 'rendered form[formGroup] element');
    assert(nameInput, 'rendered name input[formControlName] element');
    assert(emailInput, 'rendered email input[formControlName] element');
    assert(phoneInput, 'rendered phone input[formControlName] element');
    assert.equal(buttons.length, 2, 'rendered submit and reset buttons');
    const submitButton = buttons[0];
    const resetButton = buttons[1];
    assert.equal(submitButton.getAttribute('type'), 'submit');
    assert.equal(resetButton.getAttribute('type'), 'button');

    const profile = ref.instance.profile;
    const contact = profile.controls.contact;
    const name = profile.controls.name;
    const email = contact.controls.email;
    const phone = contact.controls.phone;
    assert.equal(contact, profile.get('contact'), 'nested formGroupName binds the contact FormGroup');
    assert.equal(email, contact.get('email'), 'formControlName binds the nested email control');
    assert.equal(phone, contact.get('phone'), 'formControlName binds the nested phone control');

    assert.equal(nameInput.properties.get('value'), 'Moid');
    assert.equal(emailInput.properties.get('value'), 'moid@example.com');
    assert.equal(phoneInput.properties.get('value'), '');
    assert.equal(phoneInput.properties.get('disabled'), true, 'initially disabled nested control renders disabled');

    assert.equal(phone.disabled, true);
    assert.equal(phone.enabled, false);
    assert.equal(phone.status, 'DISABLED');
    assert.equal(email.status, 'VALID');
    assert.equal(contact.status, 'VALID');
    assert.equal(profile.status, 'VALID');
    assert.equal(profile.valid, true, 'disabled required control does not invalidate nested or parent groups');
    assert.deepEqual(profile.value, { name: 'Moid', contact: { email: 'moid@example.com' } });
    assert.deepEqual(profile.getRawValue(), {
      name: 'Moid',
      contact: { email: 'moid@example.com', phone: '' },
    });
    assert.equal(ref.instance.submitted.length, 0);
    assert.equal(name.touched, false);
    assert.equal(email.touched, false);
    assert.equal(phone.touched, false);

    // Enabling the empty required phone control brings its validation back into the nested group.
    phone.enable();
    assert.equal(phone.disabled, false);
    assert.equal(phone.enabled, true);
    assert.equal(phone.status, 'INVALID');
    assert.equal(phone.hasError('required'), true);
    assert.equal(phoneInput.properties.get('disabled'), false);
    assert.equal(contact.valid, false);
    assert.equal(contact.status, 'INVALID');
    assert.equal(profile.valid, false);
    assert.equal(profile.status, 'INVALID');
    assert.deepEqual(profile.value, {
      name: 'Moid',
      contact: { email: 'moid@example.com', phone: '' },
    });

    // Synthetic input fills the required phone control and the nested group becomes valid.
    assert.equal(renderer.dispatchNativeEvent(phoneInput.id, 'input', { target: { value: '+1 555 0199' } }), true);
    assert.equal(phone.value, '+1 555 0199');
    assert.equal(phone.hasError('required'), false);
    assert.equal(phone.errors, null);
    assert.equal(contact.valid, true);
    assert.equal(profile.valid, true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(phoneInput.properties.get('value'), '+1 555 0199');

    // Synthetic input clears the nested email field and blur marks it touched.
    assert.equal(renderer.dispatchNativeEvent(emailInput.id, 'input', { target: { value: '' } }), true);
    assert.equal(email.value, '');
    assert.equal(email.errors?.['required'], true);
    assert.equal(email.touched, false);
    assert.equal(contact.valid, false);
    assert.equal(profile.valid, false);
    assert.equal(profile.invalid, true);
    assert.equal(renderer.dispatchNativeEvent(emailInput.id, 'blur', {}), true);
    assert.equal(email.touched, true);

    // Disabling the invalid nested control removes it from validation and from the parent value.
    email.disable();
    assert.equal(email.disabled, true);
    assert.equal(email.status, 'DISABLED');
    assert.equal(email.errors, null);
    assert.equal(email.hasError('required'), false);
    assert.equal(emailInput.properties.get('disabled'), true);
    assert.equal(contact.valid, true, 'nested group is valid when its only invalid control is disabled');
    assert.equal(contact.status, 'VALID');
    assert.equal(profile.valid, true, 'validity ignores disabled invalid controls');
    assert.equal(profile.status, 'VALID');
    assert.deepEqual(profile.value, { name: 'Moid', contact: { phone: '+1 555 0199' } });
    assert.deepEqual(profile.getRawValue(), {
      name: 'Moid',
      contact: { email: '', phone: '+1 555 0199' },
    });

    // Valid submit includes raw values of disabled controls and reaches the (ngSubmit) handler.
    assert.equal(name.touched, false);
    assert.equal(phone.touched, false);
    let disabledEmailSubmitPrevented = false;
    assert.equal(renderer.dispatchNativeEvent(formNode.id, 'submit', {
      target: { method: 'post' },
      preventDefault() { disabledEmailSubmitPrevented = true; },
    }), true);
    assert.equal(ref.instance.submitCount, 1);
    assert.equal(ref.instance.lastSubmitMethod, 'post');
    assert.equal(ref.instance.submitted.length, 1);
    assert.deepEqual(ref.instance.submitted[0], {
      name: 'Moid',
      contact: { email: '', phone: '+1 555 0199' },
    });
    assert.equal(disabledEmailSubmitPrevented, false, 'FormGroupDirective does not call preventDefault for method=post');
    assert.equal(name.touched, true);
    assert.equal(email.touched, true);
    assert.equal(phone.touched, true, 'markAllAsTouched reaches disabled nested controls');

    // Re-enabling the empty email control restores its required error and invalidates the nested group.
    email.enable();
    assert.equal(email.disabled, false);
    assert.equal(email.status, 'INVALID');
    assert.equal(email.hasError('required'), true);
    assert.equal(emailInput.properties.get('disabled'), false);
    assert.equal(contact.valid, false);
    assert.equal(profile.valid, false);
    assert.deepEqual(profile.value, { name: 'Moid', contact: { email: '', phone: '+1 555 0199' } });

    // Disable the valid phone control so the component reset runs with a disabled nested control.
    phone.disable();
    assert.equal(phone.disabled, true);
    assert.equal(phone.status, 'DISABLED');
    assert.equal(phoneInput.properties.get('disabled'), true);
    assert.deepEqual(profile.value, { name: 'Moid', contact: { email: '' } });

    // Reset button click invokes the template (click) handler and resets the nested FormGroup.
    assert.equal(renderer.dispatchNativeEvent(resetButton.id, 'click', {}), true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(ref.instance.resetCount, 1);
    assert.equal(ref.instance.submitCount, 1);
    assert.equal(ref.instance.submitted.length, 0);
    assert.deepEqual(profile.value, { name: '', contact: { email: '' } });
    assert.deepEqual(profile.getRawValue(), {
      name: '',
      contact: { email: '', phone: '' },
    });
    assert.equal(profile.valid, false);
    assert.equal(name.value, '');
    assert.equal(email.value, '');
    assert.equal(phone.value, '', 'reset writes values into disabled controls');
    assert.equal(phone.disabled, true, 'reset keeps disabled controls disabled');
    assert.equal(phone.status, 'DISABLED');
    assert.equal(phone.hasError('required'), false);
    assert.equal(name.hasError('required'), true);
    assert.equal(email.hasError('required'), true);
    assert.equal(name.pristine, true);
    assert.equal(name.untouched, true);
    assert.equal(email.pristine, true);
    assert.equal(email.untouched, true);
    assert.equal(phone.pristine, true);
    assert.equal(phone.untouched, true);
    assert.equal(nameInput.properties.get('value'), '');
    assert.equal(emailInput.properties.get('value'), '');
    assert.equal(phoneInput.properties.get('value'), '');
    assert.equal(phoneInput.properties.get('disabled'), true);
    assert.equal(emailInput.properties.get('disabled'), false);

    // Native form reset event path through FormGroupDirective preserves disabled state.
    assert.equal(renderer.dispatchNativeEvent(nameInput.id, 'input', { target: { value: 'Draft' } }), true);
    assert.equal(renderer.dispatchNativeEvent(emailInput.id, 'input', { target: { value: 'draft@example.com' } }), true);
    assert.equal(name.value, 'Draft');
    assert.equal(email.value, 'draft@example.com');
    assert.equal(profile.valid, true, 'enabled nested controls are valid while phone stays disabled');
    assert.deepEqual(profile.value, { name: 'Draft', contact: { email: 'draft@example.com' } });
    assert.equal(renderer.dispatchNativeEvent(formNode.id, 'reset', {}), true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.deepEqual(profile.value, { name: null, contact: { email: null } });
    assert.deepEqual(profile.getRawValue(), {
      name: null,
      contact: { email: null, phone: null },
    });
    assert.equal(name.value, null);
    assert.equal(email.value, null);
    assert.equal(phone.value, null);
    assert.equal(phone.disabled, true, 'native reset keeps the disabled nested control disabled');
    assert.equal(phone.status, 'DISABLED');
    assert.equal(phone.hasError('required'), false);
    assert.equal(name.hasError('required'), true);
    assert.equal(email.hasError('required'), true);
    assert.equal(nameInput.properties.get('value'), '');
    assert.equal(emailInput.properties.get('value'), '');
    assert.equal(phoneInput.properties.get('value'), '');
    assert.equal(phoneInput.properties.get('disabled'), true);
    assert.equal(ref.instance.submitCount, 1);

    // Enabling the phone after a native reset exposes its required error on the null value.
    phone.enable();
    assert.equal(phone.disabled, false);
    assert.equal(phone.status, 'INVALID');
    assert.equal(phone.hasError('required'), true);
    assert.equal(phoneInput.properties.get('disabled'), false);
    assert.deepEqual(profile.value, { name: null, contact: { email: null, phone: null } });
    assert.equal(profile.valid, false);

    ref.instance.resetForm();
    ref.changeDetectorRef.detectChanges();
    assert.equal(phone.disabled, true);
    assert.equal(phoneInput.properties.get('disabled'), true);
    console.log('PASS JIT ReactiveFormsModule nested formGroupName/formControlName validation, disabled controls, ngSubmit and reset');
  } finally {
    ref.destroy();
    env.destroy();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
