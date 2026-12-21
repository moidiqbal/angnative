/**
 * na-formly-native.component.ts — Native Formly components for AngNative.
 *
 * Dynamic forms from JSON schema using na-* primitives.
 * Maps Formly field types to native components:
 * - input/text/email/password/number/tel/url/search → na-text-input
 * - textarea → na-text-input (multiline)
 * - select → na-select (native dropdown)
 * - checkbox → na-switch
 * - radio → na-radio-group with na-radio
 * - radio-group → na-radio-group
 * - checkbox-group → na-switch group
 * - date → na-date-picker
 * - datetime → na-date-picker (with time)
 * - time → na-time-picker
 * - color → na-color-picker
 * - file → na-file-picker
 * - hidden → na-hidden-input
 * - group → na-view container
 * - array → na-list with add/remove
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
  type OnInit,
  Type,
} from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  NaViewComponent,
  NaTextComponent,
  NaTextInputComponent,
  NaButtonComponent,
  NaPressableComponent,
  NaScrollViewComponent,
} from '@angnative/common';
import { ANGNATIVE_RENDERER_FACTORY, NativeElement } from '@angnative/core';
import { RendererFactory2 } from '@angular/core';
import type {
  FormlyFieldConfig,
  FormlyFormOptions,
  FormlyTemplateOptions,
} from '../interfaces/index.js';

// Type registry for native field components
const NATIVE_FIELD_COMPONENTS: Record<string, Type<NaNativeFormlyField>> = {};

// Native base class for formly fields
abstract class NaNativeFormlyField {
  protected rendererFactory: RendererFactory2 = inject(ANGNATIVE_RENDERER_FACTORY);
  protected renderer = this.rendererFactory.createRenderer(null, null);
  protected element = inject(ElementRef).nativeElement as NativeElement;

  @Input() field!: FormlyFieldConfig;
  @Input() model: any = {};
  @Input() formControl!: FormControl;
  @Input() form!: FormGroup;

  abstract ngOnInit(): void;

  protected applyCommonStyles(): void {
    this.renderer.setStyle(this.element, 'display', 'flex');
    this.renderer.setStyle(this.element, 'flexDirection', 'column');
    this.renderer.setStyle(this.element, 'gap', '8px');
    this.renderer.setStyle(this.element, 'width', '100%');
  }
}

/**
 * Native Formly Form Component — Root form container
 */
@Component({
  selector: 'na-formly-form',
  standalone: true,
  imports: [ReactiveFormsModule, NaViewComponent, NaTextComponent, NaButtonComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'16px'" [style.width]="'100%'">
      <ng-container *ngFor="let field of fields">
        <na-formly-field [field]="field" [formGroup]="formGroup" [model]="model"></na-formly-field>
      </ng-container>

      <na-view *ngIf="options.submitButton || options.resetButton" [style.flexDirection]="'row'" [style.gap]="'8px'" [style.marginTop]="'16px'">
        <na-button *ngIf="options.submitButton" (click)="onSubmit($event)" [disabled]="!formGroup.valid || submitting" [style.alignSelf]="'flex-start'">
          <na-text>{{ options.submitButton?.label || 'Submit' }}</na-text>
        </na-button>
        <na-button *ngIf="options.resetButton" (click)="onReset($event)" [style.backgroundColor]="'#6B7280'" [style.alignSelf]="'flex-start'">
          <na-text>{{ options.resetButton?.label || 'Reset' }}</na-text>
        </na-button>
      </na-view>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyFormComponent implements OnInit {
  @Input() fields: FormlyFieldConfig[] = [];
  @Input() model: any = {};
  @Input() options: FormlyFormOptions = {};
  @Input() initialModel: any = {};

  @Output() submit = new EventEmitter<any>();
  @Output() modelChange = new EventEmitter<any>();
  @Output() formSubmit = new EventEmitter<any>();

  formGroup!: FormGroup;
  submitting = false;

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    const group: Record<string, FormControl> = {};

    for (const field of this.fields) {
      if (field.key) {
        const validators = this.buildValidators(field.templateOptions?.validation);
        group[field.key] = new FormControl(this.model[field.key] ?? '', validators);
      }
      if (field.fieldGroup) {
        // Nested group - will be handled by NaFormlyFieldGroup
      }
    }

    this.formGroup = new FormGroup(group);
  }

  private buildValidators(validation?: any): any[] {
    if (!validation) return [];
    const validators: any[] = [];
    if (validation.required) validators.push(Validators.required);
    if (validation.minLength) validators.push(Validators.minLength(validation.minLength));
    if (validation.maxLength) validators.push(Validators.maxLength(validation.maxLength));
    if (validation.pattern) validators.push(Validators.pattern(validation.pattern));
    if (validation.min !== undefined) validators.push(Validators.min(validation.min));
    if (validation.max !== undefined) validators.push(Validators.max(validation.max));
    return validators;
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (this.formGroup.valid) {
      this.submitting = true;
      this.model = { ...this.model, ...this.formGroup.value };
      this.submit.emit(this.model);
      this.formSubmit.emit(this.model);
      this.submitting = false;
    }
  }

  onReset(event: Event): void {
    event.preventDefault();
    this.model = { ...this.initialModel };
    this.formGroup.patchValue(this.model);
    this.modelChange.emit(this.model);
  }
}

/**
 * Native Formly Field Wrapper — Renders a single field with label, errors, hints
 */
@Component({
  selector: 'na-formly-field',
  standalone: true,
  imports: [ReactiveFormsModule, NaViewComponent, NaTextComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'4px'" [class.hidden]="field?.templateOptions?.hidden" class="formly-field">
      <na-text *ngIf="field?.templateOptions?.label" [style.fontWeight]="'500'" [style.fontSize]="'14px'" [style.color]="'#374151'">
        {{ field.templateOptions.label }}
        <span *ngIf="field.templateOptions.required" [style.color]="'#DC2626'" [style.marginLeft]="'4px'">*</span>
      </na-text>

      <na-view class="formly-field-control">
        <ng-container [ngSwitch]="field?.type">
          <!-- Input types -->
          <na-formly-input *ngSwitchCase="'input'" [field]="field" [formControl]="getControl()"></na-formly-input>
          <na-formly-input *ngSwitchCase="'text'" [field]="field" [formControl]="getControl()"></na-formly-input>
          <na-formly-input *ngSwitchCase="'email'" [field]="field" [formControl]="getControl()"></na-formly-input>
          <na-formly-input *ngSwitchCase="'password'" [field]="field" [formControl]="getControl()"></na-formly-input>
          <na-formly-input *ngSwitchCase="'number'" [field]="field" [formControl]="getControl()"></na-formly-input>
          <na-formly-input *ngSwitchCase="'tel'" [field]="field" [formControl]="getControl()"></na-formly-input>
          <na-formly-input *ngSwitchCase="'url'" [field]="field" [formControl]="getControl()"></na-formly-input>
          <na-formly-input *ngSwitchCase="'search'" [field]="field" [formControl]="getControl()"></na-formly-input>

          <!-- Textarea -->
          <na-formly-textarea *ngSwitchCase="'textarea'" [field]="field" [formControl]="getControl()"></na-formly-textarea>

          <!-- Select -->
          <na-formly-select *ngSwitchCase="'select'" [field]="field" [formControl]="getControl()"></na-formly-select>

          <!-- Checkbox -->
          <na-formly-checkbox *ngSwitchCase="'checkbox'" [field]="field" [formControl]="getControl()"></na-formly-checkbox>

          <!-- Radio -->
          <na-formly-radio *ngSwitchCase="'radio'" [field]="field" [formControl]="getControl()"></na-formly-radio>

          <!-- Radio Group -->
          <na-formly-radio-group *ngSwitchCase="'radio-group'" [field]="field" [formControl]="getControl()"></na-formly-radio-group>

          <!-- Checkbox Group -->
          <na-formly-checkbox-group *ngSwitchCase="'checkbox-group'" [field]="field" [formControl]="getControl()"></na-formly-checkbox-group>

          <!-- Date -->
          <na-formly-date *ngSwitchCase="'date'" [field]="field" [formControl]="getControl()"></na-formly-date>

          <!-- DateTime -->
          <na-formly-datetime *ngSwitchCase="'datetime'" [field]="field" [formControl]="getControl()"></na-formly-datetime>

          <!-- Time -->
          <na-formly-time *ngSwitchCase="'time'" [field]="field" [formControl]="getControl()"></na-formly-time>

          <!-- Color -->
          <na-formly-color *ngSwitchCase="'color'" [field]="field" [formControl]="getControl()"></na-formly-color>

          <!-- File -->
          <na-formly-file *ngSwitchCase="'file'" [field]="field" [formControl]="getControl()"></na-formly-file>

          <!-- Hidden -->
          <na-formly-hidden *ngSwitchCase="'hidden'" [field]="field" [formControl]="getControl()"></na-formly-hidden>

          <!-- Field Group -->
          <ng-container *ngSwitchCase="'group'" *ngIf="field?.fieldGroup">
            <na-formly-field-group [field]="field" [formGroup]="formGroup" [model]="model"></na-formly-field-group>
          </ng-container>

          <!-- Field Array -->
          <ng-container *ngSwitchCase="'array'" *ngIf="field?.fieldArray">
            <na-formly-field-array [field]="field" [formGroup]="formGroup" [model]="model"></na-formly-field-array>
          </ng-container>

          <!-- Custom template -->
          <ng-container *ngSwitchDefault>
            <na-view class="formly-field-custom">
              <na-text [style.color]="'#6B7280'" [style.fontSize]="'12px'">Custom field: {{ field?.type }}</na-text>
            </na-view>
          </ng-container>
        </ng-switch>
      </na-view>

      <!-- Validation Errors -->
      <na-view *ngIf="showErrors" [style.gap]="'4px'" class="formly-field-errors">
        <na-text *ngFor="let error of getErrors()" [style.color]="'#DC2626'" [style.fontSize]="'12px'">{{ error }}</na-text>
      </na-view>

      <!-- Description/Help Text -->
      <na-text *ngIf="field?.templateOptions?.description" [style.color]="'#6B7280'" [style.fontSize]="'12px'" class="formly-field-hint">{{ field.templateOptions.description }}</na-text>
    </na-view>
  `,
  styles: [`
    .formly-field.hidden { display: none; }
    .formly-field-control { width: 100%; }
    .formly-field-errors { padding-top: 4px; }
    .formly-field-hint { margin-top: 4px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyFieldComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl: FormControl | null = null;
  @Input() formGroup: FormGroup | null = null;
  @Input() model: any = {};
  @Input() options: FormlyFormOptions = {};
  @Input() formState: any = {};

  getControl(): FormControl {
    if (this.formControl) return this.formControl;
    if (this.field?.key && this.formGroup) {
      return this.formGroup.get(this.field.key) as FormControl;
    }
    return new FormControl('');
  }

  get showErrors(): boolean {
    const control = this.getControl();
    return control.invalid && (control.dirty || control.touched);
  }

  getErrors(): string[] {
    const control = this.getControl();
    if (!control.errors) return [];
    const errors = control.errors;
    return Object.keys(errors).map(key => {
      const message = this.field?.validationMessages?.[key];
      if (typeof message === 'function') {
        return message(errors[key], this.field);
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
}

/**
 * Native Formly Input Component — Maps to na-text-input
 */
@Component({
  selector: 'na-formly-input',
  standalone: true,
  imports: [NaTextInputComponent, NaTextComponent],
  template: `
    <na-text-input
      [type]="field?.templateOptions?.type || 'text'"
      [placeholder]="field?.templateOptions?.placeholder"
      [disabled]="field?.templateOptions?.disabled"
      [readonly]="field?.templateOptions?.readonly"
      [required]="field?.templateOptions?.required"
      [min]="field?.templateOptions?.min"
      [max]="field?.templateOptions?.max"
      [step]="field?.templateOptions?.step"
      [minlength]="field?.templateOptions?.minLength"
      [maxlength]="field?.templateOptions?.maxLength"
      [pattern]="field?.templateOptions?.pattern"
      [formControl]="formControl"
      (blur)="onBlur()"
      (focus)="onFocus()">
    </na-text-input>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyInputComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;

  onBlur(): void { this.formControl.markAsTouched(); }
  onFocus(): void { }
}

/**
 * Native Formly Textarea Component — Maps to na-text-input (multiline)
 */
@Component({
  selector: 'na-formly-textarea',
  standalone: true,
  imports: [NaTextInputComponent],
  template: `
    <na-text-input
      [type]="'textarea'"
      [placeholder]="field?.templateOptions?.placeholder"
      [disabled]="field?.templateOptions?.disabled"
      [readonly]="field?.templateOptions?.readonly"
      [required]="field?.templateOptions?.required"
      [rows]="field?.templateOptions?.rows || 3"
      [cols]="field?.templateOptions?.cols"
      [minlength]="field?.templateOptions?.minLength"
      [maxlength]="field?.templateOptions?.maxLength"
      [formControl]="formControl">
    </na-text-input>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyTextareaComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;
}

/**
 * Native Formly Select Component — Maps to native dropdown
 */
@Component({
  selector: 'na-formly-select',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent, NaScrollViewComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'4px'">
      <na-button
        (click)="toggleDropdown()"
        [style.alignItems]="'center'"
        [style.justifyContent]="'space-between'"
        [style.padding]="'12px 16px'"
        [style.backgroundColor]="'white'"
        [style.border]="'1px solid #D1D5DB'"
        [style.borderRadius]="'8px'"
        [style.minHeight]="'48px'"
        [disabled]="field?.templateOptions?.disabled">
        <na-text [style.flex]="'1'" [style.textAlign]="'left'" [style.color]="selectedValue ? '#1F2937' : '#9CA3AF'">
          {{ selectedValue || field?.templateOptions?.placeholder || 'Select...' }}
        </na-text>
        <na-text [style.color]="'#6B7280'" [style.marginLeft]="'8px'">▼</na-text>
      </na-button>

      <na-scroll-view *ngIf="isOpen" [style.maxHeight]="'200px'" [style.border]="'1px solid #D1D5DB'" [style.borderRadius]="'8px'" [style.marginTop]="'4px'" [style.backgroundColor]="'white'">
        <na-view [style.flexDirection]="'column'" *ngFor="let option of getOptions()">
          <na-button
            (click)="selectOption(option)"
            [style.alignItems]="'flex-start'"
            [style.justifyContent]="'flex-start'"
            [style.padding]="'12px 16px'"
            [style.backgroundColor]="selectedValue === option.value ? '#EFF6FF' : 'white'"
            [style.border]="'none'"
            [style.borderRadius]="'0'"
            [style.textAlign]="'left'"
            [style.width]="'100%'">
            <na-text [style.color]="selectedValue === option.value ? '#2563EB' : '#1F2937'">
              {{ option.label }}
            </na-text>
          </na-button>
        </na-view>
      </na-scroll-view>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlySelectComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;

  isOpen = false;
  selectedValue: any = null;

  ngOnInit(): void {
    this.selectedValue = this.formControl.value;
    this.formControl.valueChanges.subscribe(val => this.selectedValue = val);
  }

  getOptions(): any[] {
    return this.field?.templateOptions?.options || [];
  }

  toggleDropdown(): void {
    if (this.field?.templateOptions?.disabled) return;
    this.isOpen = !this.isOpen;
  }

  selectOption(option: any): void {
    this.formControl.setValue(option.value);
    this.selectedValue = option.value;
    this.isOpen = false;
  }
}

/**
 * Native Formly Checkbox Component — Maps to native toggle using NaPressableComponent
 */
@Component({
  selector: 'na-formly-checkbox',
  standalone: true,
  imports: [NaPressableComponent, NaTextComponent, NaViewComponent],
  template: `
    <na-view [style.flexDirection]="'row'" [style.alignItems]="'center'" [style.gap]="'12px'">
      <na-pressable
        (press)="onToggle()"
        [style.width]="'24px'"
        [style.height]="'24px'"
        [style.borderRadius]="'4px'"
        [style.border]="formControl.value ? '2px solid #3B82F6' : '2px solid #D1D5DB'"
        [style.backgroundColor]="formControl.value ? '#3B82F6' : 'transparent'"
        [style.alignItems]="'center'"
        [style.justifyContent]="'center'"
        [disabled]="field?.templateOptions?.disabled">
        <na-text *ngIf="formControl.value" [style.color]="'white'" [style.fontSize]="'14px'" [style.fontWeight]="'bold'">✓</na-text>
      </na-pressable>
      <na-text *ngIf="field?.templateOptions?.label" [style.fontSize]="'14px'" [style.color]="'#374151'">{{ field.templateOptions.label }}</na-text>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyCheckboxComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;

  onToggle(): void {
    this.formControl.setValue(!this.formControl.value);
  }
}

/**
 * Native Formly Radio Component — Single radio option
 */
@Component({
  selector: 'na-formly-radio',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaTextInputComponent],
  template: `
    <na-view [style.flexDirection]="'row'" [style.alignItems]="'center'" [style.gap]="'8px'">
      <na-text-input
        [type]="'radio'"
        [value]="option.value"
        [formControl]="formControl"
        [disabled]="field?.templateOptions?.disabled || option.disabled">
      </na-text-input>
      <na-text [style.fontSize]="'14px'" [style.color]="'#374151'">{{ option.label }}</na-text>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyRadioComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;
  @Input() option!: { value: any; label: string; disabled?: boolean };
}

/**
 * Native Formly Radio Group Component
 */
@Component({
  selector: 'na-formly-radio-group',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaFormlyRadioComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'8px'" [style.padding]="'12px'">
      <na-text *ngIf="field?.templateOptions?.label" [style.fontWeight]="'500'" [style.fontSize]="'14px'" [style.color]="'#374151'">{{ field.templateOptions.label }}</na-text>
      <na-view [style.flexDirection]="field?.templateOptions?.layout === 'horizontal' ? 'row' : 'column'" [style.gap]="'12px'" [style.flexWrap]="'wrap'">
        <na-formly-radio
          *ngFor="let option of field?.templateOptions?.options || []"
          [field]="field"
          [formControl]="formControl"
          [option]="option">
        </na-formly-radio>
      </na-view>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyRadioGroupComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;
}

/**
 * Native Formly Checkbox Group Component
 */
@Component({
  selector: 'na-formly-checkbox-group',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaFormlyCheckboxComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'8px'" [style.padding]="'12px'">
      <na-text *ngIf="field?.templateOptions?.label" [style.fontWeight]="'500'" [style.fontSize]="'14px'" [style.color]="'#374151'">{{ field.templateOptions.label }}</na-text>
      <na-view [style.flexDirection]="field?.templateOptions?.layout === 'horizontal' ? 'row' : 'column'" [style.gap]="'12px'" [style.flexWrap]="'wrap'">
        <na-formly-checkbox
          *ngFor="let option of field?.templateOptions?.options || []"
          [field]="field"
          [formControl]="getOptionControl(option)">
        </na-formly-checkbox>
      </na-view>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyCheckboxGroupComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;

  getOptionControl(option: any): FormControl {
    const arrayControl = this.formControl as FormControl;
    if (!arrayControl.value) arrayControl.setValue([]);
    const index = arrayControl.value.findIndex((v: any) => v === option.value);
    if (index >= 0) {
      return new FormControl(true);
    }
    return new FormControl(false);
  }
}

/**
 * Native Formly Date Component — Maps to na-date-picker
 */
@Component({
  selector: 'na-formly-date',
  standalone: true,
  imports: [NaTextInputComponent],
  template: `
    <na-text-input
      [type]="'date'"
      [placeholder]="field?.templateOptions?.placeholder"
      [disabled]="field?.templateOptions?.disabled"
      [readonly]="field?.templateOptions?.readonly"
      [required]="field?.templateOptions?.required"
      [min]="field?.templateOptions?.minDate"
      [max]="field?.templateOptions?.maxDate"
      [formControl]="formControl">
    </na-text-input>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyDateComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;
}

/**
 * Native Formly DateTime Component
 */
@Component({
  selector: 'na-formly-datetime',
  standalone: true,
  imports: [NaTextInputComponent],
  template: `
    <na-text-input
      [type]="'datetime-local'"
      [placeholder]="field?.templateOptions?.placeholder"
      [disabled]="field?.templateOptions?.disabled"
      [readonly]="field?.templateOptions?.readonly"
      [required]="field?.templateOptions?.required"
      [min]="field?.templateOptions?.minDate"
      [max]="field?.templateOptions?.maxDate"
      [step]="field?.templateOptions?.step || 60"
      [formControl]="formControl">
    </na-text-input>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyDatetimeComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;
}

/**
 * Native Formly Time Component
 */
@Component({
  selector: 'na-formly-time',
  standalone: true,
  imports: [NaTextInputComponent],
  template: `
    <na-text-input
      [type]="'time'"
      [placeholder]="field?.templateOptions?.placeholder"
      [disabled]="field?.templateOptions?.disabled"
      [readonly]="field?.templateOptions?.readonly"
      [required]="field?.templateOptions?.required"
      [min]="field?.templateOptions?.min"
      [max]="field?.templateOptions?.max"
      [step]="field?.templateOptions?.step || 60"
      [formControl]="formControl">
    </na-text-input>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyTimeComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;
}

/**
 * Native Formly Color Component
 */
@Component({
  selector: 'na-formly-color',
  standalone: true,
  imports: [NaTextInputComponent],
  template: `
    <na-text-input
      [type]="'color'"
      [disabled]="field?.templateOptions?.disabled"
      [required]="field?.templateOptions?.required"
      [formControl]="formControl">
    </na-text-input>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyColorComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;
}

/**
 * Native Formly File Component
 */
@Component({
  selector: 'na-formly-file',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent, NaTextInputComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'8px'">
      <na-button
        (click)="fileInput.click()"
        [disabled]="field?.templateOptions?.disabled"
        [style.backgroundColor]="'#3B82F6'"
        [style.padding]="'12px 24px'"
        [style.borderRadius]="'8px'">
        <na-text [style.color]="'white'">Choose File</na-text>
      </na-button>
      <na-text-input #fileInput [type]="'file'" [style.display]="'none'" (change)="onFileChange($event)" [multiple]="field?.templateOptions?.multiple" [accept]="field?.templateOptions?.accept"></na-text-input>
      <na-view *ngIf="fileNames.length" [style.flexDirection]="'column'" [style.gap]="'4px'" [style.marginTop]="'8px'">
        <na-text *ngFor="let name of fileNames" [style.fontSize]="'12px'" [style.color]="'#6B7280'">{{ name }}</na-text>
      </na-view>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyFileComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;

  fileNames: string[] = [];

  onFileChange(event: any): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const fileList: File[] = this.field?.templateOptions?.multiple
        ? Array.from(input.files)
        : (input.files[0] ? [input.files[0]] : []);
      this.formControl.setValue(fileList);
      this.fileNames = fileList.map((f: File) => f.name);
    }
  }
}

/**
 * Native Formly Hidden Component
 */
@Component({
  selector: 'na-formly-hidden',
  standalone: true,
  imports: [NaTextInputComponent],
  template: `
    <na-text-input [type]="'hidden'" [formControl]="formControl"></na-text-input>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyHiddenComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formControl!: FormControl;
}

/**
 * Native Formly Field Group Component
 */
@Component({
  selector: 'na-formly-field-group',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaFormlyFieldComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'16px'" [style.padding]="'16px'" [style.border]="'1px solid #E5E7EB'" [style.borderRadius]="'8px'" [style.backgroundColor]="'#F9FAFB'">
      <na-text *ngIf="field?.templateOptions?.label" [style.fontWeight]="'500'" [style.fontSize]="'16px'" [style.color]="'#1F2931'">{{ field.templateOptions.label }}</na-text>
      <ng-container *ngFor="let childField of field?.fieldGroup || []">
        <na-formly-field [field]="childField" [formGroup]="formGroup" [model]="model" [options]="options"></na-formly-field>
      </ng-container>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyFieldGroupComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formGroup!: FormGroup;
  @Input() model: any = {};
  @Input() options: FormlyFormOptions = {};
}

/**
 * Native Formly Field Array Component
 */
@Component({
  selector: 'na-formly-field-array',
  standalone: true,
  imports: [NaViewComponent, NaTextComponent, NaButtonComponent, NaFormlyFieldComponent],
  template: `
    <na-view [style.flexDirection]="'column'" [style.gap]="'12px'">
      <ng-container *ngFor="let item of getFieldArrayValue(); let i = index">
        <na-view [style.flexDirection]="'row'" [style.alignItems]="'center'" [style.gap]="'8px'" [style.padding]="'12px'" [style.border]="'1px solid #E5E7EB'" [style.borderRadius]="'8px'">
          <na-view [style.flex]="'1'">
            <na-formly-field [field]="field.fieldArray" [model]="item" [options]="options"></na-formly-field>
          </na-view>
          <na-button
            (click)="removeArrayItem(i)"
            [style.backgroundColor]="'#EF4444'"
            [style.padding]="'8px 16px'"
            [style.borderRadius]="'6px'">
            <na-text [style.color]="'white'" [style.fontSize]="'12px'">Remove</na-text>
          </na-button>
        </na-view>
      </ng-container>
      <na-button
        (click)="addArrayItem()"
        [style.alignSelf]="'flex-start'"
        [style.backgroundColor]="'#3B82F6'"
        [style.padding]="'8px 16px'"
        [style.borderRadius]="'6px'">
        <na-text [style.color]="'white'" [style.fontSize]="'12px'">Add {{ field?.templateOptions?.label || 'Item' }}</na-text>
      </na-button>
    </na-view>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaFormlyFieldArrayComponent {
  @Input() field!: FormlyFieldConfig;
  @Input() formGroup!: FormGroup;
  @Input() model: Record<string, any> = {};
  @Input() options: FormlyFormOptions = {};

  getFieldArrayValue(): any[] {
    const key = this.field?.key;
    if (!key) return [];
    const value = this.model[key];
    return Array.isArray(value) ? value : [];
  }

  addArrayItem(): void {
    const key = this.field?.key;
    if (!key) return;
    const array = this.getFieldArrayValue();
    const newItem = this.field?.fieldArray?.templateOptions?.defaultValue || {};
    array.push(newItem);
    this.model[key] = array;
  }

  removeArrayItem(index: number): void {
    const key = this.field?.key;
    if (!key) return;
    const array = this.getFieldArrayValue();
    array.splice(index, 1);
    this.model[key] = array;
  }
}

// Export all native formly components
export const NATIVE_FORMLY_COMPONENTS = [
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
] as const;