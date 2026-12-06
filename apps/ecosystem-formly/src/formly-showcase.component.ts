import { Component, signal, computed, effect } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaButtonComponent as NaButton,
  NaCardComponent as NaCard,
  NaMatButtonComponent as NaMatButton,
  NaMatInputComponent as NaMatInput,
  NaMatSelectComponent as NaMatSelect,
  NaMatOptionComponent as NaMatOption,
  NaMatCheckboxComponent as NaMatCheckbox,
  NaMatRadioComponent as NaMatRadio,
  NaMatRadioGroupComponent as NaMatRadioGroup,
  NaMatSlideToggleComponent as NaMatSlideToggle,
  NaMatDatepickerComponent as NaMatDatepicker,
  NaMatAutocompleteComponent as NaMatAutocomplete,
  NaMatFormFieldComponent as NaMatFormField,
  NaMatLabelComponent as NaMatLabel,
  NaMatHintComponent as NaMatHint,
  NaMatErrorComponent as NaMatError,
} from '@angnative/common';
import {
  FormlyFormComponent,
  FormlyFieldComponent,
  FormlyInputComponent,
  FormlySelectComponent,
  FormlyCheckboxComponent,
  FormlyRadioComponent,
  FormlyRadioGroupComponent,
  FormlyDateComponent,
  FormlyDatetimeComponent,
  FormlyColorComponent,
  FormlyFileComponent,
  FormlyHiddenComponent,
  FormlyService,
} from '@angnative/formly';
import { ReactiveFormsModule } from '@angular/forms';

interface FormlyFieldConfig {
  key: string;
  type: string;
  templateOptions?: any;
  validators?: any;
  asyncValidators?: any;
  validationMessages?: Record<string, string>;
  className?: string;
  wrapper?: string | string[];
  template?: string;
  fieldGroup?: FormlyFieldConfig[];
  fieldGroupClassName?: string;
  fieldArray?: FormlyFieldConfig;
  expressionProperties?: Record<string, any>;
  hooks?: Record<string, any>;
  hide?: boolean;
  hideExpression?: string;
  model?: any;
  formControl?: any;
  form?: any;
  formState?: any;
  parent?: FormlyFieldConfig;
  id?: string;
  options?: any;
}

@Component({
  selector: 'eco-formly-showcase',
  standalone: true,
  imports: [
    NaView,
    NaText,
    NaButton,
    NaCard,
    NaMatButton,
    NaMatInput,
    NaMatSelect,
    NaMatOption,
    NaMatCheckbox,
    NaMatRadio,
    NaMatRadioGroup,
    NaMatSlideToggle,
    NaMatDatepicker,
    NaMatAutocomplete,
    NaMatFormField,
    NaMatLabel,
    NaMatHint,
    NaMatError,
    FormlyFormComponent,
    FormlyFieldComponent,
    FormlyInputComponent,
    FormlySelectComponent,
    FormlyCheckboxComponent,
    FormlyRadioComponent,
    FormlyRadioGroupComponent,
    FormlyDateComponent,
    FormlyDatetimeComponent,
    FormlyColorComponent,
    FormlyFileComponent,
    FormlyHiddenComponent,
    ReactiveFormsModule,
  ],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'16px'" [style.backgroundColor]="'#F1F5F9'">
      <!-- Header -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'16px'">
        <na-text [style.fontSize]="'11px'" [style.fontWeight]="'bold'" [style.color]="'#4338CA'">
          ANGNATIVE  •  ECOSYSTEM SHOWCASE (NATIVE REIMPLEMENTATION)
        </na-text>
        <na-text [style.fontSize]="'24px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.marginTop]="'4px'">
          Formly Dynamic Forms Showcase
        </na-text>
        <na-text [style.fontSize]="'13px'" [style.color]="'#64748B'" [style.marginTop]="'2px'">
          Formly-compatible dynamic forms from JSON schema — validation, conditional fields, arrays, 0 WebViews.
        </na-text>

        <!-- Stats -->
        <na-view [style.flexDirection]="'row'" [style.gap]="'8px'" [style.marginTop]="'12px'" [style.flexWrap]="'wrap'">
          <na-view [style.flex]="'1'" [style.minWidth]="'120px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ fieldCount() }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              FIELDS
            </na-text>
          </na-view>
          <na-view [style.flex]="'1'" [style.minWidth]="'120px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ formValid() ? 'VALID' : 'INVALID' }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              STATUS
            </na-text>
          </na-view>
          <na-view [style.flex]="'1'" [style.minWidth]="'120px'" [style.backgroundColor]="'#F1F5F9'" [style.borderRadius]="'10px'" [style.padding]="'10px'" [style.alignItems]="'center'">
            <na-text [style.fontSize]="'18px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.textAlign]="'center'">
              {{ Object.keys(model()).length }}
            </na-text>
            <na-text [style.fontSize]="'9px'" [style.fontWeight]="'bold'" [style.color]="'#64748B'" [style.textAlign]="'center'">
              MODEL KEYS
            </na-text>
          </na-view>
        </na-view>

        <!-- Form Selector -->
        <na-view [style.marginTop]="'12px'" [style.flexDirection]="'row'" [style.gap]="'8px'" [style.flexWrap]="'wrap'">
          <na-text [style.fontSize]="'13px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'" [style.alignSelf]="'center'">
            Select Form:
          </na-text>
          <na-mat-button
            *ngFor="let form of availableForms()"
            (click)="loadForm(form.key)"
            [style.backgroundColor]="currentFormKey() === form.key ? '#2563EB' : '#F1F5F9'"
            [style.color]="currentFormKey() === form.key ? 'white' : '#0F172A'"
          >
            {{ form.label }}
          </na-mat-button>
        </na-view>
      </na-view>

      <!-- Form Container -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'16px'" [style.flex]="'1'" [style.overflow]="'auto'">
        <formly-form
          [fields]="fields()"
          [model]="model()"
          [options]="formOptions()"
          (modelChange)="onModelChange($event)"
        ></formly-form>
      </na-view>

      <!-- Model Display -->
      <na-view [style.backgroundColor]="'#0F172A'" [style.borderRadius]="'14px'" [style.padding]="'16px'" [style.maxHeight]="'200px'" [style.overflow]="'auto'">
        <na-text [style.fontSize]="'11px'" [style.fontWeight]="'bold'" [style.color]="'#4338CA'" [style.marginBottom]="'8px'">
          Live Model (JSON)
        </na-text>
        <na-text [style.fontSize]="'11px'" [style.fontFamily]="'monospace'" [style.color]="'#E2E8F0'" [style.whiteSpace]="'pre-wrap'">
          {{ modelJson() }}
        </na-text>
      </na-view>

      <!-- Footer -->
      <na-text [style.fontSize]="'11px'" [style.color]="'#94A3B8'" [style.textAlign]="'center'">
        AngNative Runtime v0.13.2 • Rust FFI / JNI • Formly Native • NATIVE views only
      </na-text>
    </na-view>
  `,
})
export class FormlyShowcaseComponent {
  private readonly formlyService = inject(FormlyService);

  readonly currentFormKey = signal('registration');
  readonly model = signal<Record<string, any>>({});
  readonly fields = signal<FormlyFieldConfig[]>([]);
  readonly formOptions = signal<any>({});

  readonly availableForms = signal([
    { key: 'registration', label: 'User Registration' },
    { key: 'profile', label: 'Profile Editor' },
    { key: 'survey', label: 'Survey Form' },
    { key: 'settings', label: 'App Settings' },
    { key: 'conditional', label: 'Conditional Fields' },
    { key: 'array', label: 'Field Arrays' },
  ]);

  readonly fieldCount = computed(() => this.countFields(this.fields()));
  readonly formValid = computed(() => {
    const m = this.model();
    return Object.keys(m).length > 0;
  });
  readonly modelJson = computed(() => JSON.stringify(this.model(), null, 2));

  constructor() {
    this.loadForm('registration');
  }

  loadForm(key: string): void {
    this.currentFormKey.set(key);
    this.model.set({});
    
    switch (key) {
      case 'registration':
        this.loadRegistrationForm();
        break;
      case 'profile':
        this.loadProfileForm();
        break;
      case 'survey':
        this.loadSurveyForm();
        break;
      case 'settings':
        this.loadSettingsForm();
        break;
      case 'conditional':
        this.loadConditionalForm();
        break;
      case 'array':
        this.loadArrayForm();
        break;
    }
  }

  private loadRegistrationForm(): void {
    this.fields.set([
      {
        key: 'firstName',
        type: 'input',
        templateOptions: {
          label: 'First Name',
          placeholder: 'Enter first name',
          required: true,
          minLength: 2,
          maxLength: 50,
        },
        validators: {
          validation: [{ name: 'required', validator: (c: any) => !!c.value }],
        },
      },
      {
        key: 'lastName',
        type: 'input',
        templateOptions: {
          label: 'Last Name',
          placeholder: 'Enter last name',
          required: true,
          minLength: 2,
          maxLength: 50,
        },
      },
      {
        key: 'email',
        type: 'input',
        templateOptions: {
          label: 'Email Address',
          placeholder: 'user@example.com',
          type: 'email',
          required: true,
        },
      },
      {
        key: 'password',
        type: 'input',
        templateOptions: {
          label: 'Password',
          placeholder: 'Enter password',
          type: 'password',
          required: true,
          minLength: 8,
        },
      },
      {
        key: 'confirmPassword',
        type: 'input',
        templateOptions: {
          label: 'Confirm Password',
          placeholder: 'Confirm password',
          type: 'password',
          required: true,
        },
        validators: {
          validation: [{ 
            name: 'match', 
            validator: (c: any) => c.value === c.root?.value?.password 
          }],
        },
        validationMessages: {
          match: 'Passwords do not match',
        },
      },
      {
        key: 'department',
        type: 'select',
        templateOptions: {
          label: 'Department',
          placeholder: 'Select department',
          required: true,
          options: [
            { label: 'Engineering', value: 'engineering' },
            { label: 'Design', value: 'design' },
            { label: 'Product', value: 'product' },
            { label: 'Marketing', value: 'marketing' },
            { label: 'Sales', value: 'sales' },
            { label: 'HR', value: 'hr' },
            { label: 'Finance', value: 'finance' },
          ],
        },
      },
      {
        key: 'role',
        type: 'select',
        templateOptions: {
          label: 'Role',
          placeholder: 'Select role',
          required: true,
          options: [
            { label: 'Junior Engineer', value: 'junior' },
            { label: 'Engineer', value: 'engineer' },
            { label: 'Senior Engineer', value: 'senior' },
            { label: 'Lead Engineer', value: 'lead' },
            { label: 'Engineering Manager', value: 'manager' },
          ],
        },
      },
      {
        key: 'salary',
        type: 'input',
        templateOptions: {
          label: 'Expected Salary ($)',
          placeholder: '100000',
          type: 'number',
          min: 30000,
          max: 500000,
          step: 1000,
        },
      },
      {
        key: 'startDate',
        type: 'date',
        templateOptions: {
          label: 'Available Start Date',
          required: true,
        },
      },
      {
        key: 'termsAccepted',
        type: 'checkbox',
        templateOptions: {
          label: 'I accept the Terms of Service and Privacy Policy',
          required: true,
        },
      },
      {
        key: 'newsletter',
        type: 'checkbox',
        templateOptions: {
          label: 'Subscribe to company newsletter',
        },
      },
    ]);

    this.formOptions.set({
      formState: {},
      submitButton: { label: 'Register', className: 'primary' },
    });
  }

  private loadProfileForm(): void {
    this.fields.set([
      {
        key: 'personalInfo',
        type: 'group',
        fieldGroup: [
          { key: 'firstName', type: 'input', templateOptions: { label: 'First Name', required: true } },
          { key: 'lastName', type: 'input', templateOptions: { label: 'Last Name', required: true } },
          { key: 'email', type: 'input', templateOptions: { label: 'Email', type: 'email', required: true } },
          { key: 'phone', type: 'input', templateOptions: { label: 'Phone', type: 'tel' } },
          { key: 'bio', type: 'textarea', templateOptions: { label: 'Bio', rows: 4, placeholder: 'Tell us about yourself...' } },
        ],
      },
      {
        key: 'preferences',
        type: 'group',
        fieldGroup: [
          { key: 'theme', type: 'select', templateOptions: { label: 'Theme', options: [{ label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' }, { label: 'System', value: 'system' }] } },
          { key: 'language', type: 'select', templateOptions: { label: 'Language', options: [{ label: 'English', value: 'en' }, { label: 'Spanish', value: 'es' }, { label: 'French', value: 'fr' }, { label: 'German', value: 'de' }] } },
          { key: 'notifications', type: 'checkbox', templateOptions: { label: 'Enable notifications' } },
          { key: 'weeklyDigest', type: 'checkbox', templateOptions: { label: 'Weekly digest email' } },
        ],
      },
      {
        key: 'avatar',
        type: 'file',
        templateOptions: { label: 'Profile Picture', accept: 'image/*' },
      },
    ]);

    this.formOptions.set({ formState: {} });
  }

  private loadSurveyForm(): void {
    this.fields.set([
      {
        key: 'satisfaction',
        type: 'radio',
        templateOptions: {
          label: 'How satisfied are you with our product?',
          required: true,
          options: [
            { label: 'Very Satisfied', value: 5 },
            { label: 'Satisfied', value: 4 },
            { label: 'Neutral', value: 3 },
            { label: 'Dissatisfied', value: 2 },
            { label: 'Very Dissatisfied', value: 1 },
          ],
        },
      },
      {
        key: 'features',
        type: 'checkbox',
        templateOptions: {
          label: 'Which features do you use most?',
          options: [
            { label: 'Dashboard', value: 'dashboard' },
            { label: 'Reports', value: 'reports' },
            { label: 'Integrations', value: 'integrations' },
            { label: 'API', value: 'api' },
            { label: 'Mobile App', value: 'mobile' },
          ],
        },
      },
      {
        key: 'nps',
        type: 'input',
        templateOptions: {
          label: 'How likely are you to recommend us? (0-10)',
          type: 'number',
          min: 0,
          max: 10,
          required: true,
        },
      },
      {
        key: 'feedback',
        type: 'textarea',
        templateOptions: {
          label: 'Additional Feedback',
          placeholder: 'Share your thoughts...',
          rows: 4,
        },
      },
      {
        key: 'contact',
        type: 'checkbox',
        templateOptions: {
          label: 'May we contact you for follow-up?',
        },
      },
      {
        key: 'email',
        type: 'input',
        templateOptions: {
          label: 'Email (if contact checked)',
          type: 'email',
          placeholder: 'your@email.com',
        },
        hideExpression: '!model.contact',
      },
    ]);

    this.formOptions.set({ formState: {} });
  }

  private loadSettingsForm(): void {
    this.fields.set([
      {
        key: 'account',
        type: 'group',
        fieldGroup: [
          { key: 'username', type: 'input', templateOptions: { label: 'Username', required: true, disabled: true } },
          { key: 'email', type: 'input', templateOptions: { label: 'Email', type: 'email', required: true } },
          { key: 'twoFactor', type: 'checkbox', templateOptions: { label: 'Enable Two-Factor Authentication' } },
        ],
      },
      {
        key: 'appearance',
        type: 'group',
        fieldGroup: [
          { key: 'theme', type: 'radio', templateOptions: { label: 'Theme', options: [{ label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' }] } },
          { key: 'compactMode', type: 'checkbox', templateOptions: { label: 'Compact Mode' } },
          { key: 'animations', type: 'checkbox', templateOptions: { label: 'Enable Animations' } },
        ],
      },
      {
        key: 'notifications',
        type: 'group',
        fieldGroup: [
          { key: 'email', type: 'checkbox', templateOptions: { label: 'Email Notifications' } },
          { key: 'push', type: 'checkbox', templateOptions: { label: 'Push Notifications' } },
          { key: 'sms', type: 'checkbox', templateOptions: { label: 'SMS Notifications' } },
          { key: 'frequency', type: 'select', templateOptions: { label: 'Frequency', options: [{ label: 'Immediate', value: 'immediate' }, { label: 'Hourly', value: 'hourly' }, { label: 'Daily', value: 'daily' }, { label: 'Weekly', value: 'weekly' }] } },
        ],
      },
      {
        key: 'dangerZone',
        type: 'group',
        fieldGroup: [
          { key: 'deleteAccount', type: 'checkbox', templateOptions: { label: 'Delete my account permanently', required: true } },
        ],
      },
    ]);

    this.formOptions.set({ formState: {} });
  }

  private loadConditionalForm(): void {
    this.fields.set([
      {
        key: 'accountType',
        type: 'radio',
        templateOptions: {
          label: 'Account Type',
          required: true,
          options: [
            { label: 'Individual', value: 'individual' },
            { label: 'Company', value: 'company' },
          ],
        },
      },
      {
        key: 'individualDetails',
        type: 'group',
        fieldGroup: [
          { key: 'firstName', type: 'input', templateOptions: { label: 'First Name', required: true } },
          { key: 'lastName', type: 'input', templateOptions: { label: 'Last Name', required: true } },
          { key: 'ssn', type: 'input', templateOptions: { label: 'SSN', type: 'password', placeholder: 'XXX-XX-XXXX' } },
        ],
        hideExpression: 'model.accountType !== "individual"',
      },
      {
        key: 'companyDetails',
        type: 'group',
        fieldGroup: [
          { key: 'companyName', type: 'input', templateOptions: { label: 'Company Name', required: true } },
          { key: 'ein', type: 'input', templateOptions: { label: 'EIN', placeholder: 'XX-XXXXXXX' } },
          { key: 'employees', type: 'input', templateOptions: { label: 'Number of Employees', type: 'number', min: 1 } },
          { key: 'industry', type: 'select', templateOptions: { label: 'Industry', options: [{ label: 'Technology', value: 'tech' }, { label: 'Healthcare', value: 'healthcare' }, { label: 'Finance', value: 'finance' }, { label: 'Retail', value: 'retail' }] } },
        ],
        hideExpression: 'model.accountType !== "company"',
      },
      {
        key: 'commonFields',
        type: 'group',
        fieldGroup: [
          { key: 'email', type: 'input', templateOptions: { label: 'Email', type: 'email', required: true } },
          { key: 'phone', type: 'input', templateOptions: { label: 'Phone', type: 'tel' } },
          { key: 'address', type: 'input', templateOptions: { label: 'Address' } },
          { key: 'city', type: 'input', templateOptions: { label: 'City' } },
          { key: 'state', type: 'input', templateOptions: { label: 'State' } },
          { key: 'zip', type: 'input', templateOptions: { label: 'ZIP Code', pattern: '^\\d{5}(-\\d{4})?$' } },
        ],
      },
    ]);

    this.formOptions.set({ formState: {} });
  }

  private loadArrayForm(): void {
    this.fields.set([
      {
        key: 'contacts',
        type: 'repeat',
        templateOptions: {
          label: 'Emergency Contacts',
          btnText: 'Add Contact',
        },
        fieldArray: {
          fieldGroup: [
            { key: 'name', type: 'input', templateOptions: { label: 'Name', required: true } },
            { key: 'relationship', type: 'select', templateOptions: { label: 'Relationship', options: [{ label: 'Spouse', value: 'spouse' }, { label: 'Parent', value: 'parent' }, { label: 'Child', value: 'child' }, { label: 'Sibling', value: 'sibling' }, { label: 'Friend', value: 'friend' }, { label: 'Other', value: 'other' }] } },
            { key: 'phone', type: 'input', templateOptions: { label: 'Phone', type: 'tel', required: true } },
            { key: 'email', type: 'input', templateOptions: { label: 'Email', type: 'email' } },
            { key: 'primary', type: 'checkbox', templateOptions: { label: 'Primary Contact' } },
          ],
        },
      },
      {
        key: 'skills',
        type: 'repeat',
        templateOptions: {
          label: 'Skills',
          btnText: 'Add Skill',
        },
        fieldArray: {
          fieldGroup: [
            { key: 'name', type: 'input', templateOptions: { label: 'Skill Name', required: true } },
            { key: 'level', type: 'select', templateOptions: { label: 'Proficiency', options: [{ label: 'Beginner', value: 1 }, { label: 'Intermediate', value: 2 }, { label: 'Advanced', value: 3 }, { label: 'Expert', value: 4 }] } },
            { key: 'years', type: 'input', templateOptions: { label: 'Years of Experience', type: 'number', min: 0, max: 50 } },
          ],
        },
      },
      {
        key: 'education',
        type: 'repeat',
        templateOptions: {
          label: 'Education',
          btnText: 'Add Education',
        },
        fieldArray: {
          fieldGroup: [
            { key: 'institution', type: 'input', templateOptions: { label: 'Institution', required: true } },
            { key: 'degree', type: 'input', templateOptions: { label: 'Degree', required: true } },
            { key: 'field', type: 'input', templateOptions: { label: 'Field of Study' } },
            { key: 'startDate', type: 'date', templateOptions: { label: 'Start Date' } },
            { key: 'endDate', type: 'date', templateOptions: { label: 'End Date' } },
            { key: 'current', type: 'checkbox', templateOptions: { label: 'Currently Enrolled' } },
          ],
        },
      },
    ]);

    this.formOptions.set({ formState: {} });
  }

  onModelChange(model: Record<string, any>): void {
    this.model.set(model);
  }

  private countFields(fields: FormlyFieldConfig[]): number {
    let count = 0;
    for (const field of fields) {
      count++;
      if (field.fieldGroup) count += this.countFields(field.fieldGroup);
      if (field.fieldArray) count += this.countFields([field.fieldArray]);
    }
    return count;
  }
}