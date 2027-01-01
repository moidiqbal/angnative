import '@angular/compiler';
import { CommonModule } from '@angular/common';
import assert from 'node:assert/strict';
import { Component, createComponent, createEnvironmentInjector, DOCUMENT, Injector, RendererFactory2 } from '@angular/core';
import { type AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';

type ProfileValue = { name: string | null; email: string | null; password: string | null; confirmPassword: string | null };

function passwordMatchValidator(formGroup: AbstractControl): { [key: string]: boolean } | null {
  const password = formGroup.get('password')!;
  const confirmPassword = formGroup.get('confirmPassword')!;

  if (!password.value && !confirmPassword.value) {
    return null;
  }

  if (password.value !== confirmPassword.value) {
    return { passwordMismatch: true };
  }

  return null;
}

class ProfileFormComposite {
  profile = new FormGroup({
    name: new FormControl<string | null>('Moid', Validators.required),
    email: new FormControl<string | null>('moid@example.com', [Validators.required, Validators.email]),
    password: new FormControl<string | null>('password123', Validators.required),
    confirmPassword: new FormControl<string | null>('password123', Validators.required),
  }, { validators: passwordMatchValidator });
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
    this.profile.reset({ name: '', email: '', password: '', confirmPassword: '' });
    this.submitted = [];
  }
}
Component({
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  template: `
    <form [formGroup]="profile" (ngSubmit)="onSubmit($event)">
      <h3>Create Account</h3>
      <div>
        <label for="name">Name</label>
        <input id="name" formControlName="name" required>
      </div>
      <div>
        <label for="email">Email</label>
        <input id="email" formControlName="email" required email>
      </div>
      <div>
        <label for="password">Password</label>
        <input id="password" formControlName="password" required>
      </div>
      <div>
        <label for="confirmPassword">Confirm Password</label>
        <input id="confirmPassword" formControlName="confirmPassword" required>
      </div>
      <button type="submit">Save</button>
      <button type="button" (click)="resetForm()">Reset</button>
      <div *ngIf="profile.errors?.['passwordMismatch']" class="error">
        Passwords do not match
      </div>
    </form>
  `,
})(ProfileFormComposite);

async function verify() {
  const factory = new AngNativeRendererFactory2();
  const renderer = factory.getRenderer();
  const host = renderer.createElement('form-password-root');
  const env = createEnvironmentInjector([
    { provide: RendererFactory2, useValue: factory },
    { provide: DOCUMENT, useValue: { head: {} } },
  ], Injector.NULL as any);
  const ref = createComponent(ProfileFormComposite, { environmentInjector: env, hostElement: host });
  try {
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();

    const formNode = host.querySelector('form');
    const nameInput = host.querySelector('#name');
    const emailInput = host.querySelector('#email');
    const passwordInput = host.querySelector('#password');
    const confirmPasswordInput = host.querySelector('#confirmPassword');
    const buttons = host.querySelectorAll('button');
    assert(formNode, 'rendered form[formGroup] element');
    assert(nameInput, 'rendered name input[formControlName] element');
    assert(emailInput, 'rendered email input[formControlName] element');
    assert(passwordInput, 'rendered password input[formControlName] element');
    assert(confirmPasswordInput, 'rendered confirmPassword input[formControlName] element');
    assert.equal(buttons.length, 2, 'rendered submit and reset buttons');
    const submitButton = buttons[0];
    const resetButton = buttons[1];
    assert.equal(submitButton.getAttribute('type'), 'submit');
    assert.equal(resetButton.getAttribute('type'), 'button');

    const profile = ref.instance.profile;
    const name = profile.controls.name;
    const email = profile.controls.email;
    const password = profile.controls.password;
    const confirmPassword = profile.controls.confirmPassword;
    assert.equal(nameInput.properties.get('value'), 'Moid');
    assert.equal(emailInput.properties.get('value'), 'moid@example.com');
    assert.equal(passwordInput.properties.get('value'), 'password123');
    assert.equal(confirmPasswordInput.properties.get('value'), 'password123');
    assert.equal(profile.valid, true);
    assert.equal(ref.instance.submitCount, 0);

    // Test cross-field password match validation - mismatched passwords
    assert.equal(profile.errors, null, 'matching passwords should have no group error');
    renderer.dispatchNativeEvent(passwordInput.id, 'input', { target: { value: 'newpass123' } });
    renderer.dispatchNativeEvent(confirmPasswordInput.id, 'input', { target: { value: 'differentpass' } });
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(password.errors, null, 'password should have no error when individually valid');
    assert.equal(confirmPassword.errors, null, 'confirmPassword should have no error when individually valid');
    assert.equal(ref.instance.profile.errors?.['passwordMismatch'], true, 'form group should have passwordMismatch error');
    assert.equal(profile.valid, false, 'form should be invalid due to password mismatch');

    // Touch both fields to trigger validation
    renderer.dispatchNativeEvent(passwordInput.id, 'blur', {});
    renderer.dispatchNativeEvent(confirmPasswordInput.id, 'blur', {});
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(ref.instance.profile.errors?.['passwordMismatch'], true, 'form group should have passwordMismatch error after blur');
    assert.equal(profile.valid, false, 'form should be invalid after blur');

    // Matching passwords - clear and re-enter matching values
    renderer.dispatchNativeEvent(passwordInput.id, 'input', { target: { value: 'matchpass' } });
    renderer.dispatchNativeEvent(confirmPasswordInput.id, 'input', { target: { value: 'matchpass' } });
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(profile.errors, null, 'form group should have no error when passwords match');
    assert.equal(profile.valid, true, 'form should be valid when passwords match');
    assert.equal(name.touched, false);
    assert.equal(email.touched, false);
    assert.equal(password.touched, true);
    assert.equal(confirmPassword.touched, true);

    // ngSubmit still fires for invalid forms (password mismatch), but refuses to record
    renderer.dispatchNativeEvent(confirmPasswordInput.id, 'input', { target: { value: 'mismatch' } });
    assert(profile.invalid);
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
    assert.equal(password.touched, true);
    assert.equal(confirmPassword.touched, true);

    // After fixing password match, valid submit reaches handler
    renderer.dispatchNativeEvent(passwordInput.id, 'input', { target: { value: 'newmatch' } });
    renderer.dispatchNativeEvent(confirmPasswordInput.id, 'input', { target: { value: 'newmatch' } });
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    let validSubmitPrevented = false;
    assert.equal(renderer.dispatchNativeEvent(formNode.id, 'submit', {
      target: { method: 'post' },
      preventDefault() { validSubmitPrevented = true; },
    }), true);
    assert.equal(ref.instance.submitCount, 2);
    assert.equal(ref.instance.submitted.length, 1);
    // Verify the submitted value has matching passwords
    const submitted = ref.instance.submitted[0];
    assert.equal(submitted.name, 'Moid');
    assert.equal(submitted.email, 'moid@example.com');
    assert.equal(submitted.password, 'newmatch');
    assert.equal(submitted.confirmPassword, 'newmatch');
    assert.equal(validSubmitPrevented, false);

    // Reset button click invokes the template (click) handler and resets the FormGroup
    assert.equal(renderer.dispatchNativeEvent(resetButton.id, 'click', {}), true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(ref.instance.resetCount, 1);
    assert.equal(ref.instance.submitted.length, 0);
    assert.equal(profile.valid, false);
    assert.equal(name.value, '');
    assert.equal(email.value, '');
    assert.equal(password.value, '');
    assert.equal(confirmPassword.value, '');
    assert.equal(name.hasError('required'), true);
    assert.equal(email.hasError('required'), true);
    assert.equal(password.hasError('required'), true);
    assert.equal(confirmPassword.hasError('required'), true);
    assert.equal(name.pristine, true);
    assert.equal(name.untouched, true);
    assert.equal(email.pristine, true);
    assert.equal(email.untouched, true);
    assert.equal(password.pristine, true);
    assert.equal(password.untouched, true);
    assert.equal(confirmPassword.pristine, true);
    assert.equal(confirmPassword.untouched, true);
    assert.equal(nameInput.properties.get('value'), '');
    assert.equal(emailInput.properties.get('value'), '');
    assert.equal(passwordInput.properties.get('value'), '');
    assert.equal(confirmPasswordInput.properties.get('value'), '');
    assert.equal(ref.instance.submitCount, 2); // reset does not increment submitCount

    // Native form reset event path through FormGroupDirective (reset) listener.
    renderer.dispatchNativeEvent(nameInput.id, 'input', { target: { value: 'Draft' } });
    renderer.dispatchNativeEvent(emailInput.id, 'input', { target: { value: 'draft@example.com' } });
    renderer.dispatchNativeEvent(passwordInput.id, 'input', { target: { value: 'resetpass' } });
    renderer.dispatchNativeEvent(confirmPasswordInput.id, 'input', { target: { value: 'resetpass' } });
    assert.equal(profile.value.name, 'Draft');
    assert.equal(renderer.dispatchNativeEvent(formNode.id, 'reset', {}), true);
    ref.changeDetectorRef.detectChanges();
    await Promise.resolve();
    assert.equal(profile.value.name, null);
    assert.equal(profile.value.email, null);
    assert.equal(profile.value.password, null);
    assert.equal(profile.value.confirmPassword, null);
    assert.equal(nameInput.properties.get('value'), '');
    assert.equal(emailInput.properties.get('value'), '');
    assert.equal(passwordInput.properties.get('value'), '');
    assert.equal(confirmPasswordInput.properties.get('value'), '');
    assert.equal(name.hasError('required'), true);
    assert.equal(email.hasError('required'), true);
    assert.equal(password.hasError('required'), true);
    assert.equal(confirmPassword.hasError('required'), true);

    console.log('PASS JIT ReactiveFormsModule cross-field password match validator, ngSubmit and reset');
  } finally {
    ref.destroy();
    env.destroy();
  }
}

verify().catch(error => { console.error(error); process.exitCode = 1; });
