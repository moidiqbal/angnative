/**
 * Formly Core Service
 *
 * Provides form building and validation services.
 */

import { Injectable, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormConfig, FormlyFormOptions, FormlyFieldConfig, FormlyTemplateOptions } from '../interfaces';

@Injectable({
  providedIn: 'root',
})
export class FormlyService {
  private fb = inject(FormBuilder);

  /** Built-in validators */
  private builtInValidators = {
    required: Validators.required,
    email: Validators.email,
    minLength: (length: number) => Validators.minLength(length),
    maxLength: Validators.maxLength(length: number),
    pattern: (pattern: string | RegExp) => Validators.pattern(pattern),
    min: (min: number) => Validators.min(min),
    max: (max: number) => Validators.max(max),
  };

  /** Built-in async validators */
  private builtInAsyncValidators = {
    // Custom async validators would go here
  };

  /** Default validation messages */
  defaultValidationMessages = {
    required: 'This field is required',
    email: 'Please enter a valid email address',
    minlength: 'Value is too short',
    maxlength: 'Value is too long',
    pattern: 'Invalid format',
    min: 'Value is too small',
    max: 'Value is too large',
    requiredTrue: 'This field must be checked',
  };

  /** Create a form group from field configs */
  createFormGroup(fields: FormlyFieldConfig[], model: any = {}): FormGroup {
    const group: any = {};
    
    fields.forEach(field => {
      group[field.key || field.id] = this.createFormControl(field);
    });

    return this.fb.group(group);
  }

  /** Create a form control from field config */
  createFormControl(field: FormlyFieldConfig): any {
    const validators = this.buildValidators(field);
    const asyncValidators = this.buildAsyncValidators(field);
    
    return this.fb.control(
      field.defaultValue ?? field.templateOptions?.defaultValue ?? null,
      validators,
      asyncValidators
    );
  }

  /** Build validators from field config */
  buildValidators(field: FormlyFieldConfig): any[] {
    const validators: any[] = [];
    const templateOptions = field.templateOptions || {};

    if (templateOptions.required) {
      validators.push(Validators.required);
    }

    if (templateOptions.minLength) {
      validators.push(Validators.minLength(templateOptions.minLength));
    }

    if (templateOptions.maxLength) {
      validators.push(Validators.maxLength(templateOptions.maxLength));
    }

    if (templateOptions.pattern) {
      validators.push(Validators.pattern(templateOptions.pattern));
    }

    if (templateOptions.min !== undefined) {
      validators.push(Validators.min(templateOptions.min));
    }

    if (templateOptions.max !== undefined) {
      validators.push(Validators.max(templateOptions.max));
    }

    // Custom validators
    if (field.validators?.validation) {
      field.validators.validation.forEach(v => {
        if (this.builtInValidators[v.name as keyof typeof this.builtInValidators]) {
          validators.push(this.builtInValidators[v.name as keyof typeof this.builtInValidators](v.validator));
        } else {
          validators.push((control: AbstractControl) => {
            const result = v.validator(control);
            return result === true ? null : { [v.name]: true };
          });
        });
    }

    return validators.length > 0 ? validators : null;
  }

  /** Build async validators from field config */
  buildAsyncValidators(field: FormlyFieldConfig): any[] {
    const validators: any[] = [];

    if (field.asyncValidators?.validation) {
      field.asyncValidators.validation.forEach(v => {
        if (this.builtInAsyncValidators[v.name as keyof typeof this.builtInAsyncValidators]) {
          validators.push(this.builtInAsyncValidators[v.name as keyof typeof this.builtInAsyncValidators](v.validator));
        } else {
          validators.push((control: any) => 
            Promise.resolve(v.validator(control)).then(result => result === true ? null : { [v.name]: true })
          );
        }
      });
    }

    return validators.length > 0 ? validators : null;
  }

  /** Get validation message for error */
  getValidationMessage(error: any, field: FormlyFieldConfig): string {
    const errorKey = Object.keys(error)[0];
    const errorValue = error[errorKey];
    
    // Check custom messages
    if (field.validationMessages?.[errorKey]) {
      const message = field.validationMessages[errorKey];
      return typeof message === 'function' ? message(errorValue, field) : message;
    }

    // Default messages
    const defaultMessages: Record<string, string> = {
      required: 'This field is required',
      email: 'Please enter a valid email address',
      minlength: `Minimum length is ${errorValue?.requiredLength}`,
      maxlength: `Maximum length is ${errorValue?.requiredLength}`,
      pattern: 'Invalid format',
      min: `Minimum value is ${errorValue?.min}`,
      max: `Maximum value is ${errorValue?.max}`,
      requiredTrue: 'This field must be checked',
    };

    return defaultMessages[errorKey] || `Invalid value (${errorKey})`;
  }

  /** Validate form */
  validateForm(formGroup: any): boolean {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      if (control instanceof FormGroup) {
        this.validateForm(control);
      } else {
        control.markAsTouched();
        control.updateValueAndValidity();
      }
    });
    return formGroup.valid;
  }

  /** Reset form */
  resetForm(formGroup: any, value?: any): void {
    formGroup.reset(value || {});
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control.markAsPristine();
      control.markAsUntouched();
      control.updateValueAndValidity();
    });
  }

  /** Get field value from model */
  getFieldValue(model: any, key: string): any {
    const keys = key.split('.');
    let value = model;
    for (const k of keys) {
      if (value === null || value === undefined) return undefined;
      value = value[k];
    }
    return value;
  }

  /** Set field value in model */
  setFieldValue(model: any, key: string, value: any): void {
    const keys = key.split('.');
    let obj = model;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!obj[keys[i]]) obj[keys[i]] = {};
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
  }

  /** Create form config from JSON schema */
  createFormConfigFromSchema(schema: any): FormlyFormConfig {
    const fields = this.schemaToFields(schema);
    return {
      fields,
      model: {},
      options: {
        formState: {},
      },
    };
  }

  /** Convert JSON schema to Formly fields */
  schemaToFields(schema: any, parentKey: string = ''): FormlyFieldConfig[] {
    if (!schema.properties) return [];

    return Object.keys(schema.properties).map(key => {
      const prop = schema.properties[key];
      const fullKey = parentKey ? `${parentKey}.${key}` : key;
      
      const field: FormlyFieldConfig = {
        key: fullKey,
        type: this.schemaTypeToFormlyType(prop),
        templateOptions: this.schemaPropertyToTemplateOptions(prop, schema.required?.includes(key)),
      };

      // Handle nested objects
      if (prop.type === 'object' && prop.properties) {
        field.type = 'group';
        field.fieldGroup = this.schemaToFields(prop, fullKey);
      }

      // Handle arrays
      if (prop.type === 'array' && prop.items) {
        field.type = 'array';
        field.fieldArray = this.schemaToFields(prop.items, fullKey)[0];
      }

      return field;
    });
  }

  /** Convert JSON schema type to Formly type */
  private schemaTypeToFormlyType(prop: any): string {
    if (prop.type === 'string') {
      if (prop.format === 'email') return 'email';
      if (prop.format === 'date') return 'date';
      if (prop.format === 'date-time') return 'datetime';
      if (prop.format === 'time') return 'time';
      if (prop.format === 'uri') return 'url';
      if (prop.format === 'email') return 'email';
      if (prop.enum) return 'select';
      return 'input';
    }
    if (prop.type === 'number' || prop.type === 'integer') return 'number';
    if (prop.type === 'boolean') return 'checkbox';
    if (prop.type === 'object') return 'group';
    if (prop.type === 'array') return 'array';
    return 'input';
  }

  /** Convert schema property to template options */
  private schemaPropertyToTemplateOptions(prop: any, required: boolean = false): FormlyTemplateOptions {
    const options: FormlyTemplateOptions = {
      required,
      label: prop.title || prop.name,
      description: prop.description,
      placeholder: prop.placeholder,
      minLength: prop.minLength,
      maxLength: prop.maxLength,
      pattern: prop.pattern,
      min: prop.minimum,
      max: prop.maximum,
      step: prop.multipleOf,
    };

    if (prop.enum) {
      options.options = prop.enum.map((value: any) => ({ value, label: value }));
    }

    if (prop.format === 'date') {
      options.type = 'date';
    } else if (prop.format === 'date-time') {
      options.type = 'datetime';
    } else if (prop.format === 'time') {
      options.type = 'time';
    } else if (prop.format === 'email') {
      options.type = 'email';
    } else if (prop.format === 'uri') {
      options.type = 'url';
    }

    return options;
  }

  /** Register custom type */
  registerType(config: any): void {
    // Implementation would register custom types
  }

  /** Register wrapper */
  registerWrapper(config: any): void {
    // Implementation would register custom wrappers
  }

  /** Register extension */
  registerExtension(config: any): void {
    // Implementation would register extensions
  }
}