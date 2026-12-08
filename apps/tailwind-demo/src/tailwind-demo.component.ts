import {
  Component,
  signal,
  computed,
  effect,
} from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaButtonComponent as NaButton,
  NaCardComponent as NaCard,
  NaMatButtonComponent as NaMatButton,
  NaMatCardComponent as NaMatCard,
  NaMatCardHeaderComponent as NaMatCardHeader,
  NaMatCardTitleComponent as NaMatCardTitle,
  NaMatCardContentComponent as NaMatCardContent,
  NaMatInputComponent as NaMatInput,
  NaMatFormFieldComponent as NaMatFormField,
  NaMatLabelComponent as NaMatLabel,
  NaMatSelectComponent as NaMatSelect,
  NaMatOptionComponent as NaMatOption,
  NaMatCheckboxComponent as NaMatCheckbox,
  NaMatSlideToggleComponent as NaMatSlideToggle,
  NaMatIconComponent as NaMatIcon,
  NaMatProgressBarComponent as NaMatProgressBar,
  NaMatProgressSpinnerComponent as NaMatProgressSpinner,
} from '@angnative/common';
import { NativeStyleEngine, TailwindJIT } from '@angnative/css';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-tailwind-demo',
  standalone: true,
  imports: [
    NaView,
    NaText,
    NaButton,
    NaCard,
    NaMatButton,
    NaMatCard,
    NaMatCardHeader,
    NaMatCardTitle,
    NaMatCardContent,
    NaMatInput,
    NaMatFormField,
    NaMatLabel,
    NaMatSelect,
    NaMatOption,
    NaMatCheckbox,
    NaMatSlideToggle,
    NaMatIcon,
    NaMatProgressBar,
    NaMatProgressSpinner,
    ReactiveFormsModule,
  ],
  template: `
    <na-view style="flex-direction: column; padding: 16px; gap: 16px; background-color: #f3f4f6; min-height: 100vh;">
      <!-- Header -->
      <na-view style="background-color: #1e40af; border-radius: 12px; padding: 16px; color: white;">
        <na-text style="font-size: 12px; font-weight: bold; color: #bfdbfe;">ANGNATIVE TAILWIND DEMO</na-text>
        <na-text style="font-size: 24px; font-weight: bold; margin-top: 4px;">Tailwind CSS JIT Showcase</na-text>
        <na-text style="font-size: 13px; color: #bfdbfe; margin-top: 4px;">Native Tailwind JIT compilation → Taffy layout engine</na-text>
      </na-view>

      <!-- Spacing & Layout Demo -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Spacing & Layout (Flex/Grid)</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-view style="flex-direction: row; flex-wrap: wrap; gap: 8px; padding: 8px;">
            <na-view class="p-2 bg-blue-100 border border-blue-300 rounded" style="width: 80px; height: 60px; display: flex; align-items: center; justify-content: center;">
              <na-text style="font-size: 11px;">p-2</na-text>
            </na-view>
            <na-view class="p-4 bg-green-100 border border-green-300 rounded" style="width: 80px; height: 60px; display: flex; align-items: center; justify-content: center;">
              <na-text style="font-size: 11px;">p-4</na-text>
            </na-view>
            <na-view class="p-6 bg-yellow-100 border border-yellow-300 rounded" style="width: 80px; height: 60px; display: flex; align-items: center; justify-content: center;">
              <na-text style="font-size: 11px;">p-6</na-text>
            </na-view>
            <na-view class="p-8 bg-red-100 border border-red-300 rounded" style="width: 80px; height: 60px; display: flex; align-items: center; justify-content: center;">
              <na-text style="font-size: 11px;">p-8</na-text>
            </na-view>
          </na-view>
          <na-view style="flex-direction: row; gap: 8px; margin-top: 8px;">
            <na-view class="m-2 bg-blue-100 border border-blue-300 rounded" style="width: 60px; height: 40px;">
              <na-text style="font-size: 10px;">m-2</na-text>
            </na-view>
            <na-view class="m-4 bg-green-100 border border-green-300 rounded" style="width: 60px; height: 40px;">
              <na-text style="font-size: 10px;">m-4</na-text>
            </na-view>
            <na-view class="m-6 bg-yellow-100 border border-yellow-300 rounded" style="width: 60px; height: 40px;">
              <na-text style="font-size: 10px;">m-6</na-text>
            </na-view>
            <na-view class="mx-auto bg-red-100 border border-red-300 rounded" style="width: 80px; height: 40px;">
              <na-text style="font-size: 10px;">mx-auto</na-text>
            </na-view>
          </na-view>
          <na-view style="margin-top: 8px; display: flex; gap: 8px;">
            <na-view class="flex-1 bg-blue-100 border border-blue-300 rounded" style="height: 50px; display: flex; align-items: center; justify-content: center;">
              <na-text style="font-size: 11px;">flex-1</na-text>
            </na-view>
            <na-view class="flex-1 bg-green-100 border border-green-300 rounded" style="height: 50px; display: flex; align-items: center; justify-content: center;">
              <na-text style="font-size: 11px;">flex-1</na-text>
            </na-view>
            <na-view class="flex-1 bg-yellow-100 border border-yellow-300 rounded" style="height: 50px; display: flex; align-items: center; justify-content: center;">
              <na-text style="font-size: 11px;">flex-1</na-text>
            </na-view>
          </na-view>
          <na-view style="margin-top: 8px; display: flex; gap: 8px;">
            <na-view class="grid-cols-2 gap-2 bg-purple-100 border border-purple-300 rounded" style="width: 120px; height: 80px; padding: 4px;">
              <na-view class="bg-white rounded" style="height: 30px;"></na-view>
              <na-view class="bg-white rounded" style="height: 30px;"></na-view>
              <na-view class="bg-white rounded" style="height: 30px;"></na-view>
              <na-view class="bg-white rounded" style="height: 30px;"></na-view>
            </na-view>
            <na-view class="flex-col gap-2 bg-pink-100 border border-pink-300 rounded" style="width: 100px; height: 80px; padding: 4px;">
              <na-view class="bg-white rounded" style="height: 30px;"></na-view>
              <na-view class="bg-white rounded" style="height: 30px;"></na-view>
            </na-view>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Typography & Colors -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Typography & Colors</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-view style="flex-direction: column; gap: 8px;">
            <na-text class="text-xs text-gray-500">text-xs text-gray-500</na-text>
            <na-text class="text-sm text-gray-600">text-sm text-gray-600</na-text>
            <na-text class="text-base text-gray-900">text-base text-gray-900</na-text>
            <na-text class="text-lg font-medium text-blue-700">text-lg font-medium text-blue-700</na-text>
            <na-text class="text-xl font-semibold text-green-800">text-xl font-semibold text-green-800</na-text>
            <na-text class="text-2xl font-bold text-red-600">text-2xl font-bold text-red-600</na-text>
            <na-text class="text-3xl font-extrabold text-purple-700">text-3xl font-extrabold text-purple-700</na-text>
            <na-text class="text-4xl font-black text-indigo-800">text-4xl font-black text-indigo-800</na-text>
          </na-view>
          <na-view style="margin-top: 16px; flex-direction: row; flex-wrap: wrap; gap: 8px;">
            <na-view class="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">Red</na-view>
            <na-view class="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm">Orange</na-view>
            <na-view class="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm">Amber</na-view>
            <na-view class="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">Yellow</na-view>
            <na-view class="bg-lime-100 text-lime-800 px-3 py-1 rounded-full text-sm">Lime</na-view>
            <na-view class="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">Green</na-view>
            <na-view class="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm">Emerald</na-view>
            <na-view class="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm">Teal</na-view>
            <na-view class="bg-cyan-100 text-cyan-800 px-3 py-1 rounded-full text-sm">Cyan</na-view>
            <na-view class="bg-sky-100 text-sky-800 px-3 py-1 rounded-full text-sm">Sky</na-view>
            <na-view class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">Blue</na-view>
            <na-view class="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm">Indigo</na-view>
            <na-view class="bg-violet-100 text-violet-800 px-3 py-1 rounded-full text-sm">Violet</na-view>
            <na-view class="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">Purple</na-view>
            <na-view class="bg-fuchsia-100 text-fuchsia-800 px-3 py-1 rounded-full text-sm">Fuchsia</na-view>
            <na-view class="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm">Pink</na-view>
            <na-view class="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-sm">Rose</na-view>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Buttons & Interactive -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Buttons & Interactive</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-view style="flex-direction: row; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;">
            <na-button class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Primary</na-button>
            <na-button class="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300">Secondary</na-button>
            <na-button class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">Success</na-button>
            <na-button class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">Danger</na-button>
            <na-button class="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-200">Outline</na-button>
            <na-button class="text-blue-600 px-4 py-2 hover:text-blue-800 hover:underline">Ghost</na-button>
          </na-view>
          <na-view style="flex-direction: row; gap: 8px; margin-bottom: 16px;">
            <na-button class="px-6 py-3 text-lg rounded-lg bg-blue-600 text-white">Large</na-button>
            <na-button class="px-4 py-2 rounded-lg bg-blue-600 text-white">Default</na-button>
            <na-button class="px-3 py-1.5 text-sm rounded-lg bg-blue-600 text-white">Small</na-button>
            <na-button class="px-2 py-1 text-xs rounded bg-blue-600 text-white">Tiny</na-button>
          </na-view>
          <na-view style="flex-direction: row; gap: 8px; margin-bottom: 16px;">
            <na-button disabled class="bg-gray-200 text-gray-400 px-4 py-2 rounded-lg cursor-not-allowed">Disabled</na-button>
            <na-button class="bg-blue-600 text-white px-4 py-2 rounded-lg" style="opacity: 0.5;">Loading</na-button>
          </na-view>

          <na-text style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #374151;">Form Controls</na-text>
          <na-view style="flex-direction: column; gap: 12px; max-width: 400px;">
            <na-mat-form-field>
              <na-mat-label>Email</na-mat-label>
              <na-mat-input type="email" placeholder="user@example.com" class="w-full" [formControl]="emailControl"></na-mat-input>
            </na-mat-form-field>
            <na-mat-form-field>
              <na-mat-label>Password</na-mat-label>
              <na-mat-input type="password" placeholder="••••••••" class="w-full" [formControl]="passwordControl"></na-mat-input>
            </na-mat-form-field>
            <na-mat-form-field>
              <na-mat-label>Select Option</na-mat-label>
              <na-mat-select [formControl]="selectControl" placeholder="Choose an option">
                <na-mat-option value="option1">Option 1</na-mat-option>
                <na-mat-option value="option2">Option 2</na-mat-option>
                <na-mat-option value="option3">Option 3</na-mat-option>
              </na-mat-select>
            </na-mat-form-field>
            <na-view style="display: flex; align-items: center; gap: 8px;">
              <na-mat-checkbox [formControl]="checkboxControl"></na-mat-checkbox>
              <na-text style="font-size: 14px;">I agree to terms</na-text>
            </na-view>
            <na-view style="display: flex; align-items: center; gap: 8px;">
              <na-mat-slide-toggle [formControl]="toggleControl"></na-mat-slide-toggle>
              <na-text style="font-size: 14px;">Enable notifications</na-text>
            </na-view>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Progress & Feedback -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Progress & Feedback</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-view style="flex-direction: column; gap: 16px;">
            <na-view>
              <na-text style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">Linear Progress: 65%</na-text>
              <na-mat-progress-bar mode="determinate" value="65" style="width: 100%; height: 8px;"></na-mat-progress-bar>
            </na-view>
            <na-view>
              <na-text style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">Buffer Progress: 45% (buffer 75%)</na-text>
              <na-mat-progress-bar mode="buffer" value="45" bufferValue="75" style="width: 100%; height: 8px;"></na-mat-progress-bar>
            </na-view>
            <na-view>
              <na-text style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">Indeterminate</na-text>
              <na-mat-progress-bar mode="indeterminate" style="width: 100%; height: 8px;"></na-mat-progress-bar>
            </na-view>
            <na-view style="margin-top: 8px;">
              <na-text style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">Spinner</na-text>
              <na-view style="display: flex; gap: 16px; align-items: center;">
                <na-mat-progress-spinner diameter="24" mode="indeterminate" color="primary"></na-mat-progress-spinner>
                <na-mat-progress-spinner diameter="32" mode="determinate" value="75" color="accent"></na-mat-progress-spinner>
                <na-mat-progress-spinner diameter="40" mode="indeterminate" color="warn"></na-mat-progress-spinner>
              </na-view>
            </na-view>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Responsive Grid -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Responsive Grid (Tailwind Grid)</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-view class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <ng-container *ngFor="let i of [1,2,3,4,5,6,7,8]">
              <na-view class="bg-gradient-to-br from-blue-500 to-purple-600 text-white p-6 rounded-xl shadow-lg"
                style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 120px;">
                <na-text style="font-size: 24px; font-weight: bold;">Card {{ i }}</na-text>
                <na-text style="font-size: 12px; opacity: 0.8; margin-top: 4px;">Responsive Grid Item</na-text>
              </na-view>
            </ng-container>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Dark Mode Toggle -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>Dark Mode Toggle</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-view style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
            <na-view class="p-4 bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700" style="min-width: 200px;">
              <na-text style="font-weight: 600; margin-bottom: 8px;">Light Mode</na-text>
              <na-text style="color: #6b7280; font-size: 13px;">Tailwind dark: variant works</na-text>
            </na-view>
            <na-view class="p-4 bg-gray-800 dark:bg-white rounded-lg shadow border border-gray-700 dark:border-gray-200" style="min-width: 200px;">
              <na-text style="font-weight: 600; margin-bottom: 8px; color: white; dark:color: #1f2937;">Dark Mode</na-text>
              <na-text style="color: #9ca3af; dark:color: #9ca3af; font-size: 13px;">Toggle with dark: variant</na-text>
            </na-view>
          </na-view>
          <na-view style="margin-top: 16px; display: flex; align-items: center; gap: 12px;">
            <na-text style="font-size: 14px; font-weight: 500; color: #374151;">Toggle Dark Mode:</na-text>
            <na-mat-slide-toggle [formControl]="darkModeControl"></na-mat-slide-toggle>
            <na-text style="font-size: 14px; color: #6b7280;">{{ darkMode() ? 'Dark' : 'Light' }}</na-text>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- JIT Compiler Demo -->
      <na-mat-card>
        <na-mat-card-header>
          <na-mat-card-title>JIT Compiler Demo</na-mat-card-title>
        </na-mat-card-header>
        <na-mat-card-content>
          <na-view style="flex-direction: column; gap: 12px;">
            <na-text style="font-size: 13px; color: #6b7280;">Enter Tailwind classes to see JIT compilation:</na-text>
            <na-mat-form-field style="width: 100%;">
              <na-mat-label>Tailwind Classes</na-mat-label>
              <na-mat-input [formControl]="jitInput" placeholder="e.g., flex p-4 bg-blue-500 text-white rounded-lg"></na-mat-input>
            </na-mat-form-field>
            <na-view style="margin-top: 8px; padding: 12px; background: #f9fafb; border-radius: 6px; font-family: monospace; font-size: 12px; white-space: pre-wrap; overflow-x: auto;">
              <na-text>{{ jitOutput() }}</na-text>
            </na-view>
            <na-view style="margin-top: 8px; display: flex; gap: 8px; flex-wrap: wrap;">
              <na-button (click)="jitInput.setValue('flex p-4 bg-blue-500 text-white rounded-lg')" class="bg-blue-600 text-white px-3 py-1.5 rounded text-sm">Preset: Button</na-button>
              <na-button (click)="jitInput.setValue('grid grid-cols-3 gap-4')" class="bg-green-600 text-white px-3 py-1.5 rounded text-sm">Preset: Grid</na-button>
              <na-button (click)="jitInput.setValue('flex flex-col gap-4 p-6 bg-gray-50 rounded-xl shadow-lg')" class="bg-purple-600 text-white px-3 py-1.5 rounded text-sm">Preset: Card</na-button>
              <na-button (click)="jitInput.setValue('')" class="bg-gray-200 text-gray-700 px-3 py-1.5 rounded text-sm">Clear</na-button>
            </na-view>
          </na-view>
        </na-mat-card-content>
      </na-mat-card>

      <!-- Footer -->
      <na-text style="font-size: 11px; color: #9ca3af; text-align: center; margin-top: 16px;">
        AngNative Runtime v0.13.2 • Rust FFI / JNI • Tailwind JIT → Taffy → Native • NATIVE views only
      </na-text>
    </na-view>
  `,
  styles: []
})
export class TailwindDemoComponent {
  darkMode = signal(false);
  darkModeControl = new FormControl(false);
  jitInput = new FormControl('flex p-4 bg-blue-500 text-white rounded-lg');

  emailControl = new FormControl('');
  passwordControl = new FormControl('');
  selectControl = new FormControl('');
  checkboxControl = new FormControl(false);
  toggleControl = new FormControl(false);

  jitOutput = computed(() => {
    const input = this.jitInput.value?.trim() || '';
    if (!input) return 'Enter Tailwind classes above...';

    try {
      const engine = new TailwindJIT();
      const result = engine.compile(input);
      return `Classes: ${result.classes.map(c => c.base).join(', ')}\n\nStyles: ${JSON.stringify(result.styles, null, 2)}`;
    } catch (e: any) {
      return `Error: ${e.message}`;
    }
  });

  constructor() {
    effect(() => {
      this.darkMode.set(this.darkModeControl.value ?? false);
    });
  }
}