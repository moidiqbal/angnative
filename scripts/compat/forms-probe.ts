import '@angular/compiler';
import assert from 'node:assert/strict';
import { ElementRef } from '@angular/core';
import { DefaultValueAccessor, FormControl } from '@angular/forms';
import { AngNativeRenderer } from '../../packages/core/dist/renderer';

const renderer = new AngNativeRenderer();
const field = renderer.createElement('input');
try {
  const control = new FormControl('initial');
  const accessor = new DefaultValueAccessor(renderer, new ElementRef(field), false);
  // Wire the same callbacks as an input host. No compiled template or device IME here.
  control.registerOnChange(value => accessor.writeValue(value));
  control.registerOnDisabledChange(disabled => accessor.setDisabledState(disabled));
  accessor.registerOnChange(value => control.setValue(value, { emitModelToViewChange: false }));
  accessor.registerOnTouched(() => control.markAsTouched());
  const input = renderer.listen(field, 'input', event => accessor._handleInput(event.target.value));
  const blur = renderer.listen(field, 'blur', () => accessor.onTouched());
  control.setValue('edit');
  assert.equal(field.properties.get('value'), 'edit');
  renderer.dispatchNativeEvent(field.id, 'input', { target: { value: 'مرحبا' } });
  assert.equal(control.value, 'مرحبا');
  assert.equal(control.touched, false);
  renderer.dispatchNativeEvent(field.id, 'blur', {});
  assert.equal(control.touched, true);
  control.disable();
  assert.equal(field.properties.get('disabled'), true);
  control.enable();
  assert.equal(field.properties.get('disabled'), false);
  control.reset();
  assert.equal(field.properties.get('value'), '');
  assert.equal(control.touched, false);
  input();
  blur();
  console.log('PASS Angular Forms model writes, Arabic input, blur, disabled and reset');
} finally {
  renderer.destroy();
}
