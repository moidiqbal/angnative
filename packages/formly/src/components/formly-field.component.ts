/**
 * Formly Core
 *
 * Dynamic forms from JSON schema for AngNative.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  Output,
  type OnInit,
  EventEmitter,
} from '@angular/core';
import {
  AngNativeRendererFactory2,
  NativeElement,
} from '@angnative/core';
import type { FormlyFieldConfig, FormlyFormOptions, FormlyFormConfig } from '../interfaces/index.js';

@Component({
  selector: 'na-formly-form',
  standalone: true,
  template: `
    <form [formGroup]="formGroup" (ngSubmit)="onSubmit($event)" class="formly-form">
      <ng-container *ngFor="let field of fields">
        <na-formly-field [field]="field" [model]="model" [options]="options"></na-formly-field>
      </ng-container>
      
      <div class="formly-buttons" *ngIf="options.submitButton || options.resetButton">
        <button *ngIf="options.submitButton" 
                type="submit" 
                class="btn btn-primary"
                [disabled]="!formGroup.valid || submitting"
                [class]="options.submitButton.className">
          {{ options.submitButton.label }}
        </button>
        <button *ngIf="options.resetButton" 
                type="button" 
                class="btn btn-secondary"
                (click)="onReset($event)"
                [class]="options.resetButton.className">
          {{ options.resetButton.label }}
        </button>
      </div>
    </form>
  `,
  styles: [`
    .formly-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .formly-buttons {
      display: flex;
      gap: 8px;
      margin-top: 16px;
    }
    .formly-field {
      margin-bottom: 16px;
    }
    .formly-field-label {
      display: block;
      margin-bottom: 4px;
      font-weight: 500;
    }
    .formly-field-error {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 4px;
    }
    .formly-field-hint {
      color: #6c757d;
      font-size: 0.875rem;
      margin-top: 4px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyFormComponent implements OnInit {
  @Input() fields: FormlyFieldConfig[] = [];
  @Input() model: any = {};
  @Input() options: FormlyFormOptions = {};
  @Input() initialModel: any = {};
  
  @Output() submit = new EventEmitter<any>();
  @Output() modelChange = new EventEmitter<any>();
  @Output() formSubmit = new EventEmitter<any>();

  formGroup: any = null;
  submitting = false;

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    // Initialize form group based on fields
    // In a real implementation, this would create a reactive form group
    // For now, we'll use a simple object
    this.formGroup = {
      value: this.model,
      valid: true,
      controls: {},
      status: 'VALID',
      valueChanges: {
        subscribe: (fn: any) => ({ unsubscribe: () => {} })
      }
    };
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (this.formGroup.valid) {
      this.submitting = true;
      this.submit.emit(this.model);
      this.formSubmit.emit(this.model);
      this.submitting = false;
    }
  }

  onReset(event: Event): void {
    event.preventDefault();
    this.model = { ...this.initialModel };
    this.modelChange.emit(this.model);
  }
}

/**
 * Formly Field Component
 *
 * Renders a single form field based on configuration.
 */
@Component({
  selector: 'na-formly-field',
  standalone: true,
  template: `
    <div class="formly-field" [class.hidden]="field.hidden">
      <label *ngIf="field.templateOptions?.label" class="formly-field-label">
        {{ field.templateOptions.label }}
        <span *ngIf="field.templateOptions.required" class="text-danger">*</span>
      </label>
      
      <div class="formly-field-control">
        <ng-container [ngSwitch]="field.type">
          <!-- Input -->
          <na-formly-input *ngSwitchCase="'input'" [field]="field"></na-formly-input>
          <na-formly-input *ngSwitchCase="'text'" [field]="field"></na-formly-input>
          <na-formly-input *ngSwitchCase="'email'" [field]="field"></na-formly-input>
          <na-formly-input *ngSwitchCase="'password'" [field]="field"></na-formly-input>
          <na-formly-input *ngSwitchCase="'number'" [field]="field"></na-formly-input>
          <na-formly-input *ngSwitchCase="'tel'" [field]="field"></na-formly-input>
          <na-formly-input *ngSwitchCase="'url'" [field]="field"></na-formly-input>
          <na-formly-input *ngSwitchCase="'search'" [field]="field"></na-formly-input>
          
          <!-- Textarea -->
          <na-formly-textarea *ngSwitchCase="'textarea'" [field]="field"></na-formly-textarea>
          
          <!-- Select -->
          <na-formly-select *ngSwitchCase="'select'" [field]="field"></na-formly-select>
          
          <!-- Checkbox -->
          <na-formly-checkbox *ngSwitchCase="'checkbox'" [field]="field"></na-formly-checkbox>
          
          <!-- Radio -->
          <na-formly-radio *ngSwitchCase="'radio'" [field]="field"></na-formly-radio>
          
          <!-- Radio Group -->
          <na-formly-radio-group *ngSwitchCase="'radio-group'" [field]="field"></na-formly-radio-group>
          
          <!-- Checkbox Group -->
          <na-formly-checkbox-group *ngSwitchCase="'checkbox-group'" [field]="field"></na-formly-checkbox-group>
          
          <!-- Date -->
          <na-formly-date *ngSwitchCase="'date'" [field]="field"></na-formly-date>
          
          <!-- DateTime -->
          <na-formly-datetime *ngSwitchCase="'datetime'" [field]="field"></na-formly-datetime>
          
          <!-- Time -->
          <na-formly-time *ngSwitchCase="'time'" [field]="field"></na-formly-time>
          
          <!-- Color -->
          <na-formly-color *ngSwitchCase="'color'" [field]="field"></na-formly-color>
          
          <!-- File -->
          <na-formly-file *ngSwitchCase="'file'" [field]="field"></na-formly-file>
          
          <!-- Hidden -->
          <na-formly-hidden *ngSwitchCase="'hidden'" [field]="field"></na-formly-hidden>
          
          <!-- Field Group -->
          <ng-container *ngSwitchCase="'group'" *ngIf="field.fieldGroup">
            <div class="formly-field-group" [class]="'formly-field-group-' + (field.fieldGroupClassName || '')">
              <ng-container *ngFor="let childField of field.fieldGroup">
                <na-formly-field [field]="childField" [model]="model" [options]="options"></na-formly-field>
              </ng-container>
            </div>
          </ng-container>
          
          <!-- Field Array -->
          <ng-container *ngSwitchCase="'array'" *ngIf="field.fieldArray">
            <div class="formly-field-array">
              <ng-container *ngFor="let item of getFieldArrayValue(); let i = index">
                <div class="formly-field-array-item">
                  <na-formly-field [field]="field.fieldArray" [model]="item" [options]="options"></na-formly-field>
                  <button type="button" class="btn btn-sm btn-outline-danger" (click)="removeArrayItem(i)">
                    Remove
                  </button>
                </div>
              </ng-container>
              <button type="button" class="btn btn-sm btn-outline-primary" (click)="addArrayItem()">
                Add {{ field.templateOptions?.label || 'Item' }}
              </button>
            </div>
          </ng-container>
          
          <!-- Custom -->
          <ng-container *ngSwitchDefault>
            <div class="formly-field-custom">
              <ng-container *ngIf="field.template">
                <ng-template [ngTemplateOutlet]="field.template" [ngTemplateOutletContext]="{ field: field, model: model }"></ng-template>
              </ng-container>
            </div>
          </ng-container>
        </ng-switch>
      </div>
      
      <!-- Validation Errors -->
      <div *ngIf="showErrors" class="formly-field-errors">
        <div *ngFor="let error of getErrors()" class="formly-field-error">
          {{ error }}
        </div>
      </div>
      
      <!-- Description/Help Text -->
      <div *ngIf="field.templateOptions?.description" class="formly-field-hint">
        {{ field.templateOptions.description }}
      </div>
    </div>
  `,
  styles: [`
    .formly-field {
      margin-bottom: 16px;
    }
    .formly-field.hidden {
      display: none;
    }
    .formly-field-label {
      display: block;
      margin-bottom: 4px;
      font-weight: 500;
    }
    .formly-field-error {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 4px;
    }
    .formly-field-hint {
      color: #6c757d;
      font-size: 0.875rem;
      margin-top: 4px;
    }
    .formly-field-group {
      padding: 16px;
      border: 1px solid #dee2e6;
      border-radius: 4px;
      background-color: #f8f9fa;
    }
    .formly-field-array-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px;
      border: 1px solid #dee2e6;
      border-radius: 4px;
      margin-bottom: 8px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyFieldComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() model: any = {};
  @Input() options: FormlyFormOptions = {};
  @Input() formControl: any = null;
  @Input() form: any = null;
  @Input() formState: any = {};

  get showErrors(): boolean {
    if (!this.field.formControl) return false;
    return this.field.formControl.invalid && (this.field.formControl.dirty || this.field.formControl.touched);
  }

  getErrors(): string[] {
    if (!this.field.formControl?.errors) return [];
    return Object.keys(this.field.formControl.errors).map(key => {
      const message = this.field.validationMessages?.[key];
      if (typeof message === 'function') {
        return message(this.field.formControl.errors[key], this.field);
      }
      return message || this.getDefaultErrorMessage(key);
    });
  }

  private getDefaultErrorMessage(key: string): string {
    const messages: Record<string, string> = {
      required: 'This field is required',
      email: 'Please enter a valid email address',
      minlength: 'Value is too short',
      maxlength: 'Value is too long',
      pattern: 'Invalid format',
      min: 'Value is too small',
      max: 'Value is too large',
    };
    return messages[key] || `Invalid value (${key})`;
  }

  getFieldArrayValue(): any[] {
    const key = this.field.key;
    if (!key) return [];
    const value = this.model[key];
    return Array.isArray(value) ? value : [];
  }

  addArrayItem(): void {
    const array = this.getFieldArrayValue();
    const newItem = this.field.fieldArray?.templateOptions?.defaultValue || {};
    array.push(newItem);
  }

  removeArrayItem(index: number): void {
    const array = this.getFieldArrayValue();
    array.splice(index, 1);
  }
}

/**
 * Formly Input Component
 */
@Component({
  selector: 'na-formly-input',
  standalone: true,
  template: `
    <input [type]="field.templateOptions?.type || 'text'"
           [formControl]="formControl"
           [placeholder]="field.templateOptions?.placeholder"
           [disabled]="field.templateOptions?.disabled"
           [readonly]="field.templateOptions?.readonly"
           [required]="field.templateOptions?.required"
           [min]="field.templateOptions?.min"
           [max]="field.templateOptions?.max"
           [step]="field.templateOptions?.step"
           [minlength]="field.templateOptions?.minLength"
           [maxlength]="field.templateOptions?.maxLength"
           [pattern]="field.templateOptions?.pattern"
           [class]="getInputClass()"
           [attr.autocomplete]="field.templateOptions?.autocomplete"
           [attr.list]="field.templateOptions?.list"
           (blur)="onBlur()"
           (focus)="onFocus()">
  `,
  styles: [`
    .formly-input {
      width: 100%;
      padding: 8px 12px;
      font-size: 1rem;
      line-height: 1.5;
      color: #212529;
      background-color: #fff;
      background-clip: padding-box;
      border: 1px solid #ced4da;
      border-radius: 0.375rem;
      transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
    }
    .formly-input:focus {
      border-color: #86b7fe;
      outline: 0;
      box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
    }
    .formly-input:disabled {
      background-color: #e9ecef;
      opacity: 1;
    }
    .formly-input.is-invalid {
      border-color: #dc3545;
    }
    .formly-input:focus.is-invalid {
      box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.25);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyInputComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;

  getInputClass(): string {
    const classes = ['formly-input'];
    if (this.formControl?.invalid && (this.formControl.dirty || this.formControl.touched)) {
      classes.push('is-invalid');
    }
    return classes.join(' ');
  }
}

/**
 * Formly Textarea Component
 */
@Component({
  selector: 'na-formly-textarea',
  standalone: true,
  template: `
    <textarea [formControl]="formControl"
              [placeholder]="field.templateOptions?.placeholder"
              [disabled]="field.templateOptions?.disabled"
              [readonly]="field.templateOptions?.readonly"
              [required]="field.templateOptions?.required"
              [rows]="field.templateOptions?.rows || 3"
              [cols]="field.templateOptions?.cols"
              [minlength]="field.templateOptions?.minLength"
              [maxlength]="field.templateOptions?.maxLength"
              [class]="getTextareaClass()"></textarea>
  `,
  styles: [`
    .formly-textarea {
      width: 100%;
      padding: 8px 12px;
      font-size: 1rem;
      line-height: 1.5;
      color: #212529;
      background-color: #fff;
      background-clip: padding-box;
      border: 1px solid #ced4da;
      border-radius: 0.375rem;
      transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
      resize: vertical;
    }
    .formly-textarea:focus {
      border-color: #86b7fe;
      outline: 0;
      box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
    }
    .formly-textarea:disabled {
      background-color: #e9ecef;
      opacity: 1;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyTextareaComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly Select Component
 */
@Component({
  selector: 'na-formly-select',
  standalone: true,
  template: `
    <select [formControl]="formControl"
            [disabled]="field.templateOptions?.disabled"
            [required]="field.templateOptions?.required"
            [multiple]="field.templateOptions?.multiple"
            [compareWith]="field.templateOptions?.compareWith"
            class="formly-select">
      <option *ngIf="!field.templateOptions?.required" value="">Select...</option>
      <ng-container *ngFor="let option of field.templateOptions?.options || []">
        <option *ngIf="!option.group" [value]="option.value">{{ option.label }}</option>
        <optgroup *ngIf="option.group" [label]="option.group">
          <option *ngFor="let child of option.children || []" [value]="child.value">{{ child.label }}</option>
        </optgroup>
      </ng-container>
    </select>
  `,
  styles: [`
    .formly-select {
      width: 100%;
      padding: 8px 12px;
      font-size: 1rem;
      line-height: 1.5;
      color: #212529;
      background-color: #fff;
      background-clip: padding-box;
      border: 1px solid #ced4da;
      border-radius: 0.375rem;
      transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
      appearance: none;
      background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
      background-repeat: no-repeat;
      background-position: right 0.75rem center;
      background-size: 16px 12px;
    }
    .formly-select:focus {
      border-color: #86b7fe;
      outline: 0;
      box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlySelectComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly Checkbox Component
 */
@Component({
  selector: 'na-formly-checkbox',
  standalone: true,
  template: `
    <div class="form-check">
      <input type="checkbox" 
             class="form-check-input"
             [formControl]="formControl"
             [id]="'formly-' + field.key"
             [disabled]="field.templateOptions?.disabled"
             [required]="field.templateOptions?.required"
             [checked]="field.templateOptions?.checked">
      <label class="form-check-label" [for]="'formly-' + field.key">
        {{ field.templateOptions?.label }}
      </label>
    </div>
  `,
  styles: [`
    .form-check {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .form-check-input {
      width: 1rem;
      height: 1rem;
      margin-top: 0.125rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyCheckboxComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly Radio Component
 */
@Component({
  selector: 'na-formly-radio',
  standalone: true,
  template: `
    <div class="form-check">
      <input type="radio" 
             class="form-check-input"
             [formControl]="formControl"
             [id]="'formly-' + field.key + '-' + option.value"
             [value]="option.value"
             [disabled]="field.templateOptions?.disabled || option.disabled"
             [required]="field.templateOptions?.required">
      <label class="form-check-label" [for]="'formly-' + field.key + '-' + option.value">
        {{ option.label }}
      </label>
    </div>
  `,
  styles: [`
    .form-check {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyRadioComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
  @Input() option!: { value: any; label: string; disabled?: boolean };
}

/**
 * Formly Radio Group Component
 */
@Component({
  selector: 'na-formly-radio-group',
  standalone: true,
  template: `
    <fieldset [disabled]="field.templateOptions?.disabled">
      <legend *ngIf="field.templateOptions?.label" class="form-label">{{ field.templateOptions.label }}</legend>
      <div class="formly-radio-group" [class]="'formly-radio-group-' + (field.templateOptions?.layout || 'vertical')">
        <na-formly-radio *ngFor="let option of field.templateOptions?.options || []" 
                         [field]="field" 
                         [formControl]="formControl" 
                         [option]="option"></na-formly-radio>
      </div>
    </fieldset>
  `,
  styles: [`
    .formly-radio-group.vertical {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .formly-radio-group.horizontal {
      display: flex;
      flex-direction: row;
      gap: 16px;
      flex-wrap: wrap;
    }
    fieldset {
      border: none;
      padding: 0;
      margin: 0;
    }
    legend {
      margin-bottom: 8px;
      font-weight: 500;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyRadioGroupComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly Checkbox Group Component
 */
@Component({
  selector: 'na-formly-checkbox-group',
  standalone: true,
  template: `
    <fieldset [disabled]="field.templateOptions?.disabled">
      <legend *ngIf="field.templateOptions?.label" class="form-label">{{ field.templateOptions.label }}</legend>
      <div class="formly-checkbox-group" [class]="'formly-checkbox-group-' + (field.templateOptions?.layout || 'vertical')">
        <div *ngFor="let option of field.templateOptions?.options || []" class="form-check">
          <input type="checkbox" 
                 class="form-check-input"
                 [formControl]="formControl"
                 [id]="'formly-' + field.key + '-' + option.value"
                 [value]="option.value"
                 [disabled]="field.templateOptions?.disabled || option.disabled">
          <label class="form-check-label" [for]="'formly-' + field.key + '-' + option.value">
            {{ option.label }}
          </label>
        </div>
      </div>
    </fieldset>
  `,
  styles: [`
    .formly-checkbox-group.vertical {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .formly-checkbox-group.horizontal {
      display: flex;
      flex-direction: row;
      gap: 16px;
      flex-wrap: wrap;
    }
    fieldset {
      border: none;
      padding: 0;
      margin: 0;
    }
    legend {
      margin-bottom: 8px;
      font-weight: 500;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyCheckboxGroupComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly Date Component
 */
@Component({
  selector: 'na-formly-date',
  standalone: true,
  template: `
    <input type="date" 
           [formControl]="formControl"
           [placeholder]="field.templateOptions?.placeholder"
           [disabled]="field.templateOptions?.disabled"
           [readonly]="field.templateOptions?.readonly"
           [required]="field.templateOptions?.required"
           [min]="field.templateOptions?.minDate"
           [max]="field.templateOptions?.maxDate"
           class="formly-input formly-date">
  `,
  styles: [`
    .formly-date {
      width: 100%;
      padding: 8px 12px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyDateComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly DateTime Component
 */
@Component({
  selector: 'na-formly-datetime',
  standalone: true,
  template: `
    <input type="datetime-local" 
           [formControl]="formControl"
           [placeholder]="field.templateOptions?.placeholder"
           [disabled]="field.templateOptions?.disabled"
           [readonly]="field.templateOptions?.readonly"
           [required]="field.templateOptions?.required"
           [min]="field.templateOptions?.minDate"
           [max]="field.templateOptions?.maxDate"
           [step]="field.templateOptions?.step || 60"
           class="formly-input formly-datetime">
  `,
  styles: [`
    .formly-datetime {
      width: 100%;
      padding: 8px 12px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyDatetimeComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly Time Component
 */
@Component({
  selector: 'na-formly-time',
  standalone: true,
  template: `
    <input type="time" 
           [formControl]="formControl"
           [placeholder]="field.templateOptions?.placeholder"
           [disabled]="field.templateOptions?.disabled"
           [readonly]="field.templateOptions?.readonly"
           [required]="field.templateOptions?.required"
           [min]="field.templateOptions?.min"
           [max]="field.templateOptions?.max"
           [step]="field.templateOptions?.step || 60"
           class="formly-input formly-time">
  `,
  styles: [`
    .formly-time {
      width: 100%;
      padding: 8px 12px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyTimeComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly Color Component
 */
@Component({
  selector: 'na-formly-color',
  standalone: true,
  template: `
    <input type="color" 
           [formControl]="formControl"
           [disabled]="field.templateOptions?.disabled"
           [required]="field.templateOptions?.required"
           class="formly-input formly-color">
  `,
  styles: [`
    .formly-color {
      width: 100%;
      height: 40px;
      padding: 4px;
      border: 1px solid #ced4da;
      border-radius: 0.375rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyColorComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}

/**
 * Formly File Component
 */
@Component({
  selector: 'na-formly-file',
  standalone: true,
  template: `
    <div class="formly-file">
      <input type="file" 
             [formControl]="formControl"
             [disabled]="field.templateOptions?.disabled"
             [required]="field.templateOptions?.required"
             [multiple]="field.templateOptions?.multiple"
             [accept]="field.templateOptions?.accept"
             class="form-control"
             (change)="onFileChange($event)">
      <div *ngIf="getFileNames().length" class="formly-file-list mt-2">
        <small *ngFor="let name of getFileNames()" class="text-muted d-block">{{ name }}</small>
      </div>
    </div>
  `,
  styles: [`
    .formly-file {
      width: 100%;
    }
    .formly-file-list {
      margin-top: 8px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyFileComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.formControl.setValue(this.field.templateOptions?.multiple ? Array.from(input.files) : input.files[0]);
    }
  }

  getFileNames(): string[] {
    const value = this.formControl?.value;
    if (!value) return [];
    if (Array.isArray(value)) {
      return value.map((f: File) => f.name);
    }
    return [value.name];
  }
}

/**
 * Formly Hidden Component
 */
@Component({
  selector: 'na-formly-hidden',
  standalone: true,
  template: `
    <input type="hidden" [formControl]="formControl">
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormlyHiddenComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: any = null;
}