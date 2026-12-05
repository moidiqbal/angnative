/**
 * Formly Core Types
 *
 * Type definitions for Formly dynamic forms from JSON schema.
 */

export interface FormlyFieldConfig {
  /** Field key */
  key?: string;
  /** Field type */
  type?: string;
  /** Field label */
  label?: string;
  /** Field placeholder */
  placeholder?: string;
  /** Field description/help text */
  description?: string;
  /** Whether field is required */
  required?: boolean;
  /** Whether field is disabled */
  disabled?: boolean;
  /** Whether field is hidden */
  hidden?: boolean | ((field: FormlyFieldConfig) => boolean);
  /** Default value */
  defaultValue?: any;
  /** Initial value */
  value?: any;
  /** Validators */
  validators?: FormlyValidators;
  /** Async validators */
  asyncValidators?: FormlyAsyncValidators;
  /** Validation messages */
  validationMessages?: Record<string, string | ((error: any, field: FormlyFieldConfig) => string)>;
  /** Field class */
  className?: string;
  /** Wrapper component */
  wrapper?: string | string[];
  /** Field template */
  template?: string;
  /** Template options */
  templateOptions?: FormlyTemplateOptions;
  /** Field group */
  fieldGroup?: FormlyFieldConfig[];
  /** Field group class */
  fieldGroupClassName?: string;
  /** Field array */
  fieldArray?: FormlyFieldConfig;
  /** Expression properties */
  expressionProperties?: Record<string, string | ((field: FormlyFieldConfig) => any)>;
  /** Lifecycle hooks */
  hooks?: FormlyLifecycleHooks;
  /** Custom properties */
  [key: string]: any;
}

/** Template options */
export interface FormlyTemplateOptions {
  /** Label */
  label?: string;
  /** Placeholder */
  placeholder?: string;
  /** Description */
  description?: string;
  /** Required */
  required?: boolean;
  /** Disabled */
  disabled?: boolean;
  /** Hidden */
  hidden?: boolean;
  /** Type */
  type?: string;
  /** Pattern */
  pattern?: string;
  /** Min length */
  minLength?: number;
  /** Max length */
  maxLength?: number;
  /** Min */
  min?: number | string;
  /** Max */
  max?: number | string;
  /** Step */
  step?: number | string;
  /** Options for select/radio/checkbox */
  options?: FormlySelectOption[];
  /** Rows for textarea */
  rows?: number;
  /** Cols for textarea */
  cols?: number;
  /** Accept for file input */
  accept?: string;
  /** Multiple for file input */
  multiple?: boolean;
  /** Checked for checkbox */
  checked?: boolean;
  /** Indeterminate for checkbox */
  indeterminate?: boolean;
  /** Color for color input */
  color?: string;
  /** Date format */
  dateFormat?: string;
  /** Time format */
  timeFormat?: string;
  /** Min date */
  minDate?: Date | string;
  /** Max date */
  maxDate?: Date | string;
  /** Timezone */
  timezone?: string;
  /** Step for time */
  step?: number;
  /** Hours step */
  hourStep?: number;
  /** Minute step */
  minuteStep?: number;
  /** Second step */
  secondStep?: number;
  /** Show seconds */
  showSeconds?: boolean;
  /** Show meridian */
  showMeridian?: boolean;
  /** Format 24h */
  format24h?: boolean;
  /** Placeholder */
  placeholder?: string;
  /** Rows for select */
  rows?: number;
  /** Multiple for select */
  multiple?: boolean;
  /** Compare with for select */
  compareWith?: (a: any, b: any) => boolean;
  /** Option label key */
  labelProp?: string;
  /** Option value key */
  valueProp?: string;
  /** Option group key */
  groupProp?: string;
  /** Option disabled key */
  disabledProp?: string;
  /** Custom class */
  className?: string;
  /** Custom style */
  style?: { [key: string]: string };
  /** Custom attributes */
  attributes?: { [key: string]: string };
  /** Custom properties */
  [key: string]: any;
}

/** Select option */
export interface FormlySelectOption {
  value: any;
  label: string;
  disabled?: boolean;
  group?: string;
}

/** Validators */
export interface FormlyValidators {
  validation: FormlyValidator[];
}

/** Validator */
export interface FormlyValidator {
  name: string;
  validator: (control: any) => boolean | Promise<boolean>;
  message?: string | ((error: any, field: FormlyFieldConfig) => string);
}

/** Async validators */
export interface FormlyAsyncValidators {
  validation: FormlyAsyncValidator[];
}

/** Async validator */
export interface FormlyAsyncValidator {
  name: string;
  validator: (control: any) => Promise<boolean>;
  message?: string | ((error: any, field: FormlyFieldConfig) => string);
}

/** Lifecycle hooks */
export interface FormlyLifecycleHooks {
  onInit?: (field: FormlyFieldConfig) => void;
  onChanges?: (field: FormlyFieldConfig) => void;
  onDestroy?: (field: FormlyFieldConfig) => void;
  onInit?: (field: FormlyFieldConfig) => void;
  onSubmit?: (field: FormlyFieldConfig) => void;
  onReset?: (field: FormlyFieldConfig) => void;
}

/** Formly form config */
export interface FormlyFormConfig {
  /** Form fields */
  fields: FormlyFieldConfig[];
  /** Form model */
  model?: any;
  /** Form options */
  options?: FormlyFormOptions;
  /** Form submit handler */
  onSubmit?: (model: any) => void;
  /** Form reset handler */
  onReset?: (model: any) => void;
}

/** Formly form options */
export interface FormlyFormOptions {
  /** Form ID */
  id?: string;
  /** Form name */
  name?: string;
  /** Form class */
  className?: string;
  /** Form submit button */
  submitButton?: FormlySubmitButtonOptions;
  /** Form reset button */
  resetButton?: FormlyResetButtonOptions;
  /** Form validation messages */
  validationMessages?: Record<string, string>;
  /** Field wrapper */
  wrapper?: string | string[];
  /** Field class */
  fieldClass?: string;
  /** Form layout */
  layout?: 'vertical' | 'horizontal' | 'inline';
  /** Label width */
  labelWidth?: number | string;
  /** Control width */
  controlWidth?: number | string;
}

/** Submit button options */
export interface FormlySubmitButtonOptions {
  label: string;
  className?: string;
  type?: 'submit' | 'button';
  disabled?: boolean;
  className?: string;
}

/** Reset button options */
export interface FormlyResetButtonOptions {
  label: string;
  className?: string;
  type?: 'reset' | 'button';
  disabled?: boolean;
  className?: string;
}

/** Formly field */
export interface FormlyField {
  key: string;
  type: string;
  templateOptions: FormlyTemplateOptions;
  validators: FormlyValidators;
  asyncValidators: FormlyAsyncValidators;
  validationMessages: Record<string, string>;
  className: string;
  wrapper: string[];
  template: string;
  fieldGroup: FormlyField[];
  fieldGroupClassName: string;
  fieldArray: FormlyField | null;
  expressionProperties: Record<string, any>;
  hooks: FormlyLifecycleHooks;
  hide: boolean;
  hideExpression: string | null;
  model: any;
  formControl: any;
  form: any;
  formState: any;
  parent: FormlyField | null;
  id: string;
  options: FormlyFormOptions;
  type: string;
}

/** Formly config */
export interface FormlyConfig {
  types: FormlyTypeConfig[];
  wrappers: FormlyWrapperConfig[];
  extensions: FormlyExtensionConfig[];
  validationMessages: Record<string, string>;
  baseTypes: string[];
  defaultWrapper: string;
  defaultType: string;
}

/** Type config */
export interface FormlyTypeConfig {
  name: string;
  component: any;
  wrappers: string[];
  defaultOptions: Partial<FormlyFieldConfig>;
  extends?: string;
}

/** Wrapper config */
export interface FormlyWrapperConfig {
  name: string;
  component: any;
  types: string[];
}

/** Extension config */
export interface FormlyExtensionConfig {
  name: string;
  extension: { onInit?: (field: FormlyFieldConfig) => void };
}

/** Formly form */
export interface FormlyForm {
  fields: FormlyFieldConfig[];
  model: any;
  options: FormlyFormOptions;
  form: any;
  formControl: any;
  submit(): void;
  reset(): void;
  validate(): boolean;
  getFields(): FormlyField[];
  getField(key: string): FormlyField | null;
  removeField(key: string): void;
  addField(field: FormlyFieldConfig, index?: number): void;
  setFieldProperty(key: string, property: string, value: any): void;
  getFieldValue(key: string): any;
  setFieldValue(key: string, value: any): void;
  getValue(): any;
  setValue(value: any): void;
  reset(value?: any): void;
  validate(): boolean;
  checkValidity(): boolean;
}

/** Formly field controller */
export interface FormlyFieldController {
  field: FormlyFieldConfig;
  formControl: any;
  form: any;
  options: FormlyFormOptions;
  model: any;
  formState: any;
  id: string;
  options: FormlyFormOptions;
  showError: boolean;
  errorMessage: string;
  validate(): boolean;
  updateValue(value: any, options?: { emitEvent?: boolean; emitModelToViewChange?: boolean; emitViewToModelChange?: boolean }): void;
  setValue(value: any, options?: { emitEvent?: boolean; emitModelToViewChange?: boolean; emitViewToModelChange?: boolean }): void;
  patchValue(value: any, options?: { emitEvent?: boolean; emitModelToViewChange?: boolean; emitViewToModelChange?: boolean }): void;
  reset(value?: any, options?: { emitEvent?: boolean }): void;
  markAsTouched(): void;
  markAsUntouched(): void;
  markAsDirty(): void;
  markAsPristine(): void;
  markAsPending(): void;
  setErrors(errors: any): void;
  setAsyncValidators(validators: FormlyAsyncValidators): void;
  setValidators(validators: FormlyValidators): void;
  clearValidators(): void;
  clearAsyncValidators(): void;
  updateValueAndValidity(options?: { onlySelf?: boolean; emitEvent?: boolean }): void;
  setHidden(hidden: boolean): void;
  setDisabled(disabled: boolean): void;
  setRequired(required: boolean): void;
  setDisabledState(isDisabled: boolean): void;
}

/** Formly validation error */
export interface FormlyValidationError {
  field: FormlyFieldConfig;
  error: any;
  message: string;
  path: string;
}

/** Formly validation result */
export interface FormlyValidationResult {
  valid: boolean;
  errors: FormlyValidationError[];
}