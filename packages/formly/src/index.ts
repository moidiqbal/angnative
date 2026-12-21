/**
 * @angnative/formly - Dynamic forms from JSON schema for AngNative
 *
 * Formly-compatible dynamic form generation with JSON schema support.
 */

// Core service
export { FormlyService } from './core/formly.service.js';

// Core components
export { FormlyFormComponent } from './components/formly-field.component.js';
export { FormlyFieldComponent } from './components/formly-field.component.js';

// Input components
export { FormlyInputComponent } from './components/formly-field.component.js';
export { FormlyTextareaComponent } from './components/formly-field.component.js';
export { FormlySelectComponent } from './components/formly-field.component.js';
export { FormlyCheckboxComponent } from './components/formly-field.component.js';
export { FormlyRadioComponent } from './components/formly-field.component.js';
export { FormlyRadioGroupComponent } from './components/formly-field.component.js';
export { FormlyCheckboxGroupComponent } from './components/formly-field.component.js';
export { FormlyDateComponent } from './components/formly-field.component.js';
export { FormlyDatetimeComponent } from './components/formly-field.component.js';
export { FormlyTimeComponent } from './components/formly-field.component.js';
export { FormlyColorComponent } from './components/formly-field.component.js';
export { FormlyFileComponent } from './components/formly-field.component.js';
export { FormlyHiddenComponent } from './components/formly-field.component.js';

// Native components (AngNative primitives)
export {
  NaFormlyFormComponent,
  NaFormlyFieldComponent,
  NaFormlyInputComponent,
  NaFormlyTextareaComponent,
  NaFormlySelectComponent,
  NaFormlyCheckboxComponent,
  NaFormlyRadioComponent,
  NaFormlyRadioGroupComponent,
  NaFormlyCheckboxGroupComponent,
  NaFormlyDateComponent,
  NaFormlyDatetimeComponent,
  NaFormlyTimeComponent,
  NaFormlyColorComponent,
  NaFormlyFileComponent,
  NaFormlyHiddenComponent,
  NaFormlyFieldGroupComponent,
  NaFormlyFieldArrayComponent,
  NATIVE_FORMLY_COMPONENTS,
} from './native/na-formly-native.component.js';

// Interfaces
export type {
  FormlyFieldConfig,
  FormlyTemplateOptions,
  FormlySelectOption,
  FormlyValidators,
  FormlyValidator,
  FormlyAsyncValidators,
  FormlyAsyncValidator,
  FormlyLifecycleHooks,
  FormlyFormConfig,
  FormlyFormOptions,
  FormlySubmitButtonOptions,
  FormlyResetButtonOptions,
  FormlyField,
  FormlyConfig,
  FormlyTypeConfig,
  FormlyWrapperConfig,
  FormlyExtensionConfig,
  FormlyForm,
  FormlyFieldController,
  FormlyValidationError,
  FormlyValidationResult,
} from './interfaces/index.js';